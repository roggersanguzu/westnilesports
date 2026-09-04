import "server-only";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export function cloudinarySignature(folder: string) {
  const timestamp = Math.round(Date.now() / 1000);
  const root = process.env.CLOUDINARY_ROOT_FOLDER || "westnilesports";
  const target = `${root}/${folder.replace(/[^a-z0-9/_-]/gi, "")}`;
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder: target },
    process.env.CLOUDINARY_API_SECRET || "",
  );
  return {
    timestamp,
    folder: target,
    signature,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  };
}

export { cloudinary };
