import { Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
import * as streamifier from 'streamifier';

@Injectable()
export class CloudinaryService {

    // generateUploadSignature
generateUploadSignature(folder: string = 'file-uploads') {
    const timestamp = Math.round(Date.now() / 1000);
    const paramsToSign: Record<string, string | number> = {
      folder,
      timestamp,
    };

    const apiSecret = cloudinary.config().api_secret;
    if (!apiSecret) {
      throw new Error('Cloudinary API secret is not configured');
    }

    const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

    return {
      signature,
      timestamp,
      folder,
      apiKey: cloudinary.config().api_key,
      cloudName: cloudinary.config().cloud_name,
    };
  }

    async uploadFile(
        file: Express.Multer.File,
        folder: string = 'file-uploads',
    ): Promise<UploadApiResponse | UploadApiErrorResponse> {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: folder,
                    resource_type: 'auto',
                },
                (error, result) => {
                    if (error) return reject(error);

                    if (!result) {
                        return reject(new Error('Cloudinary upload failed: No result returned'));
                    }

                    resolve(result);
                },
            );

            streamifier.createReadStream(file.buffer).pipe(uploadStream);
        });
    }

    async deleteFile(publicId: string): Promise<any> {
        return await cloudinary.uploader.destroy(publicId);
    }
}