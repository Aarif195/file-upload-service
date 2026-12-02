import { IsOptional, IsString } from 'class-validator';

export class UploadFileDto {
  @IsOptional()
  @IsString()
  folder?: string;

  @IsOptional()
  @IsString()
  batchId?: string;
}

export interface SaveUploadedMetadataDto {
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
  publicId: string;
  folderPath?: string;
  batchId?: string;
}

