const PHOTO_MAX_SIDE = 1600; // 긴 변 기준. 보기에 충분하고 5장 합쳐도 서버 한도(4MB) 아래

/** 사진을 브라우저에서 줄여 webp로 (위치 등 EXIF 정보도 이때 빠진다). 실패하면 null */
export async function shrinkPhoto(file: File, maxSide = PHOTO_MAX_SIDE): Promise<Blob | null> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    return await new Promise((r) => canvas.toBlob(r, "image/webp", 0.8));
  } catch {
    return null;
  }
}
