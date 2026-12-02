import { Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { PrismaService } from '../prisma/prisma.service';
import { SaveUploadedMetadataDto } from 'src/common/dto/upload-file.dto/upload-file.dto';

@Injectable()
export class UploadService {
  constructor(
    private readonly cloudinaryService: CloudinaryService,
    private readonly prisma: PrismaService,
  ) { }

// getUploadSignature
  async getUploadSignature(folder?: string) {
    const targetFolder = folder || 'file-uploads';
    return this.cloudinaryService.generateUploadSignature(targetFolder);
  }

  // saveUploadedMetadata
  async saveUploadedMetadata(dto: SaveUploadedMetadataDto) {
    const folder = dto.folderPath || 'file-uploads';

    const savedMetadata = await this.prisma.fileMetadata.create({
      data: {
        originalName: dto.originalName,
        filename: dto.publicId,
        mimetype: dto.mimetype,
        size: dto.size,
        url: dto.url,
        publicId: dto.publicId,
        folderPath: folder,
        batchId: dto.batchId || null,
      },
    });

    return {
      message: 'File metadata saved successfully',
      data: savedMetadata,
    };
  }

  //   getAllFiles
  async getAllFiles() {
    return await this.prisma.fileMetadata.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  //   getFileById
  async getFileById(id: string) {
    const file = await this.prisma.fileMetadata.findUnique({
      where: { id },
    });

    if (!file) {
      throw new NotFoundException (`File with ID ${id} not found`);
    }

    return {
      message: 'File retrieved successfully',
      data: file,
    };
  }

// getFilesByBatchId
async getFilesByBatchId(batchId: string) {
  const files = await this.prisma.fileMetadata.findMany({
    where: { batchId },
    orderBy: { createdAt: 'desc' },
  });

  if (!files.length) {
    throw new NotFoundException(`No files found for batch ID ${batchId}`);
  }

  return {
    message: 'Batch files retrieved successfully',
    batchId,
    count: files.length,
    data: files,
  };
}

}