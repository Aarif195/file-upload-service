import {
  Controller,
  Post,
  Get,
  Body,
  Param,
} from '@nestjs/common';
import { UploadService } from './upload.service';
import {type SaveUploadedMetadataDto} from 'src/common/dto/upload-file.dto/upload-file.dto';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) { }

  // get signature
  @Post('signature')
  async getSignature(@Body('folder') folder?: string) {
    return await this.uploadService.getUploadSignature(folder);
  }

  // save to db
  @Post('metadata')
  async saveMetadata(@Body() dto: SaveUploadedMetadataDto) {
    return await this.uploadService.saveUploadedMetadata(dto);
  }

  //   getAllFiles
  @Get('files')
  async listFiles() {
    return await this.uploadService.getAllFiles();
  }

  // getFileById
  @Get('files/:id')
  async getFile(@Param('id') id: string) {
    return await this.uploadService.getFileById(id);
  }

  // getFilesByBatchId
  @Get('batch/:batchId')
  async getBatchFiles(@Param('batchId') batchId: string) {
    return await this.uploadService.getFilesByBatchId(batchId);
  }

}