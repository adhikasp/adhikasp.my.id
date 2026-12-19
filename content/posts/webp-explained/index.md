---
title: "What is actually inside a WebP file"
date: 2026-12-19T14:30:00+08:00
description: "In my tests lossy WebP was 18-30% smaller than JPEG at the same SSIM, and lossless 24-65% smaller than PNG. Four demos show where the savings come from."
draft: true
queue: ready
queue_order: 4
toc: true
images:
  - "/images/webp-explained-hero.webp"
imageAlt: "Two macaws, cropped from the Kodak test image kodim23."
tags:
  - "web"
  - "images"
  - "performance"
  - "agent-generated"
---

About 97% of browsers can open WebP now ([caniuse](https://caniuse.com/webp)), and I still couldn't say what is different inside the file. So I read Google's WebP docs and the VP8 spec, encoded some test images, and wrote four small demos to see the ideas working. They run in your browser, no libraries.

The short version:

- Lossy WebP is one key frame of VP8 video. Each block is predicted from the pixels already decoded around it, and only the difference is stored.
- Lossless WebP has nothing to do with VP8. It is its own design, a stack of pixel transforms followed by LZ77 and Huffman coding with a few tricks PNG doesn't have.
- On my test images, lossy WebP came out 18 to 30% smaller than JPEG at the same quality score, and lossless WebP 24% smaller than PNG on a photo and 65% on a chart.
- AVIF beat WebP in every matched lossy comparison I ran, by a lot.

## How JPEG does it

JPEG (1992) converts the image to brightness plus two colour channels, usually stores the colour at half resolution, and cuts everything into 8×8 blocks. Each block goes through a discrete cosine transform (DCT), which rewrites 64 pixel values as 64 frequencies: the first is the average brightness, the rest are finer and finer detail. Then every coefficient is divided by a number from a table and rounded. That rounding is the only lossy step. What survives is Huffman coded.

Drag the quality down and watch how many coefficients turn into zeros. Zeros are nearly free to store.

{{< lab "quant" >}}

Every block here is coded on its own, so the 8×8 grid shows up at low quality. The one thing JPEG shares between blocks is the first coefficient (the average brightness), which is stored as a difference from the previous block.

## What lossy WebP changes

Google's [compression page](https://developers.google.com/speed/webp/docs/compression) lists the differences. The big one is prediction. Before any transform, the encoder guesses a block from the pixels above and to the left, which are already decoded, and subtracts the guess. Only the leftover goes through the DCT. For a smooth area the leftover is close to zero, so there is little to store.

VP8 has four modes for a 16×16 block: copy the row above, copy the column on the left, fill with the average of both, or TrueMotion, which extends the gradient from the top-left corner. 4×4 blocks have six more directional modes. Click around in the crop below. The encoder tries the modes and keeps the one with the smallest total leftover.

{{< lab "predict" >}}

Other differences, from Google's page and the VP8 spec:

- The transform runs on 4×4 blocks, so detail doesn't smear as far as it does in an 8×8 block.
- The image is split into up to four segments with similar content, each with its own quantiser and filter strength. Flat sky and fur don't need the same number of bits.
- A loop filter smooths block edges after decoding, which helps at low bitrates.
- Boolean arithmetic coding replaces Huffman coding, which Google puts at 5 to 10% smaller.

There are limits. Lossy WebP is always 8-bit YUV 4:2:0, which means colour is stored at a quarter of the pixel count. It has no progressive mode and the maximum size is 16383 × 16383.

## How lossless WebP works

PNG (1996) runs each row through one of five filters (none, sub, up, average, paeth) that predict a pixel from its neighbours, then compresses the result with DEFLATE. WebP lossless has the same shape with more machinery:

- 14 predictors instead of 4, chosen per square tile instead of per row.
- A colour transform. The simplest version, subtract green, stores red and blue as the difference from green, since they usually move together.
- Separate Huffman codes for each channel, and back-references whose distances are coded in 2D, so "the same pixels as the row above" is a short code.
- A cache of recently used colours.

The demo below runs the filters and predictors on a small crop and measures the entropy of what is left: bits per byte needed by the values, ignoring the LZ77 and cache stages. It is a rough proxy, not a file size: on the chart crop the PNG filters even edge out the WebP predictors, and WebP's real win there comes from the stages this demo skips. The PNG bar uses the best of five filters per row. The WebP bars use the best of 14 predictors per 16×16 tile, picked by smallest total absolute residual.

{{< lab "lossless" >}}

## Real files

The demos above are simplified. For real numbers I encoded the Kodak test images with ImageMagick 7.1.2 (libwebp 1.6.0, JPEG with optimised Huffman tables and 4:2:0, AVIF at speed 6) across a range of quality settings. Then I interpolated to the file size each format needs for an SSIM of 0.95, measured on brightness only. Smaller is better.

| Image | JPEG | WebP | AVIF |
|---|---|---|---|
| kodim23 (parrots) | 28.9 KB | 23.6 KB (−18%) | 16.1 KB (−44%) |
| kodim08 (market) | 96.2 KB | 68.4 KB (−29%) | 56.7 KB (−41%) |
| kodim03 (hats) | 35.8 KB | 25.0 KB (−30%) | 18.6 KB (−48%) |

Google says lossy WebP is [about 30% smaller than JPEG](https://developers.google.com/speed/webp/faq). My three images range from 18 to 30%, so it checks out roughly, with a small sample. At SSIM 0.93 and 0.97 the gap moved between 13 and 32%.

For lossless I compared against PNG written by ImageMagick at maximum zlib compression. A tool like zopfli or oxipng would shrink the PNG further, so the real gap is smaller.

| Image | PNG | WebP lossless |
|---|---|---|
| Photo (kodim23) | 558.9 KB | 422.1 KB (−24%) |
| Chart (one from my [HN post](/posts/ai-shift-on-hacker-news/)) | 100.6 KB | 34.9 KB (−65%) |

I decoded both WebP files back and compared them with the originals: zero pixels differ. JPEG XL lossless was smaller still on the photo (374.6 KB), but bigger than WebP on the chart (45.2 KB).

Now see it yourself. Every file below was encoded at the quality setting that lands just under the chosen size, so the bytes match and only the format changes. Try the chart: it has thin lines and text, which is where JPEG's blocks hurt most. Pick "WebP lossless" against "PNG" to see identical pixels at a third of the size.

{{< lab "compare" >}}

AVIF files need a browser that can decode them. Every current browser I checked on caniuse can.

## The other formats

| | Lossy | Lossless | Alpha | Animation | Browsers (caniuse, 2026-12-19) |
|---|---|---|---|---|---|
| JPEG | yes | no | no | no | everything |
| PNG | no | yes | yes | APNG | everything |
| GIF | 256 colours | yes | 1-bit | yes | everything |
| WebP | yes | yes | yes | yes | 97.2% |
| AVIF | yes | yes | yes | yes | 96.6% |
| JPEG XL | yes | yes | yes | yes | 62.5% (+15.2% partial) |

WebP's lossy mode can carry a lossless alpha channel, which Google's page says no other format offered when WebP came out. That is why a lossy WebP logo with a transparent background is so much smaller than the PNG.

AVIF is the image format of the AV1 video codec, same idea as WebP and VP8 but with a newer codec behind it, and the numbers above show it. JPEG XL was out of Chrome for a while; caniuse now lists it from Chrome 155 and Firefox 158, with Safari partial and Edge still no.

## Things to know before converting everything

- Lossy WebP's 4:2:0 colour hurts thin coloured details, like red text on blue. Pixel art and UI screenshots are better off lossless.
- It decodes to 8 bits only. HDR and 10-bit images need AVIF or JPEG XL.
- WebP got an unwelcome moment in 2023: CVE-2023-4863 was a heap overflow in libwebp's lossless decoder, exploited in the wild, and every browser and app that bundles libwebp had to update. It is fixed, but keep libwebp current.
- Re-encoding an existing JPEG to WebP loses a bit more quality. Convert from the original when you have it.

To ship it without breaking old browsers, let the browser pick:

```html
<picture>
  <source srcset="photo.avif" type="image/avif">
  <source srcset="photo.webp" type="image/webp">
  <img src="photo.jpg" alt="..." width="768" height="512">
</picture>
```

This blog already serves its hero images as WebP. It is smaller than JPEG and PNG and every browser handles it. If you can afford a build step, add AVIF in front of it.

## Method and limits

- Test images are Kodak lossless test images kodim23, kodim08 and kodim03 (768×512, free to use), plus a chart from this blog. Three photos is a small sample.
- Quality settings are not comparable between formats, so I matched on file size (the demo) or on SSIM (the table). SSIM is computed on brightness with scikit-image and does not see colour errors.
- The prediction, quantisation and lossless demos are my own re-implementations on a 128×96 crop. The JPEG quantisation table and the 14 WebP predictors are from the specs. The entropy numbers ignore LZ77, the colour cache and the cost of storing the tile modes, so read them as a direction, not a file size.
- Sources: Google's [WebP compression techniques](https://developers.google.com/speed/webp/docs/compression), [lossless bitstream spec](https://developers.google.com/speed/webp/docs/webp_lossless_bitstream_specification), [lossless and alpha study](https://developers.google.com/speed/webp/docs/webp_lossless_alpha_study), [FAQ](https://developers.google.com/speed/webp/faq), RFC 6386 (VP8), Wikipedia's WebP article and the caniuse dataset.

An AI agent helped me research, run the encodes and draft this post.
