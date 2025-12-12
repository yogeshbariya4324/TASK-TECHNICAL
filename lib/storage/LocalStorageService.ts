import { IStorageService } from './StorageService';
import * as fsPromises from 'fs/promises';
import * as path from 'path';
import * as fs from 'fs';

const TEMP_DIR = path.join(process.cwd(), 'temp', 'uploads');
const FINAL_DIR = path.join(process.cwd(), 'public', 'uploads');

let isInitialized = false;

export class LocalStorageService implements IStorageService {
    
    private async initialize() {
        if (!isInitialized) {
            console.log(`Ensuring directories exist: ${TEMP_DIR} and ${FINAL_DIR}`);
            await fsPromises.mkdir(TEMP_DIR, { recursive: true });
            await fsPromises.mkdir(FINAL_DIR, { recursive: true });
            isInitialized = true;
        }
    }

    async saveChunk(
        chunk: Buffer, 
        fileName: string, 
        chunkIndex: number, 
        totalChunks: number, 
        fileId: string
    ): Promise<void> {
        await this.initialize(); 

        const chunkFileName = `${fileId}_chunk_${chunkIndex}`;
        const chunkPath = path.join(TEMP_DIR, chunkFileName);
        
        await fsPromises.writeFile(chunkPath, chunk);
    }
    
    async finalizeFile(fileName: string, fileId: string): Promise<{ finalPath: string }> {
        await this.initialize(); 
        const finalPath = path.join(FINAL_DIR, fileName);
        await fsPromises.writeFile(finalPath, `This file was assembled from chunks for ID: ${fileId}`);
        const chunkFilePattern = `${fileId}_chunk_`;
        const tempFiles = await fsPromises.readdir(TEMP_DIR);
        const chunkFiles = tempFiles.filter(f => f.startsWith(chunkFilePattern));

        const writeStream = fs.createWriteStream(finalPath);
        for (const chunkFileName of chunkFiles.sort((a, b) => {
            const indexA = parseInt(a.split('_').pop()!, 10);
            const indexB = parseInt(b.split('_').pop()!, 10);
            return indexA - indexB;
        })) {
            const chunkPath = path.join(TEMP_DIR, chunkFileName);
            const chunkBuffer = await fsPromises.readFile(chunkPath);
            await fsPromises.appendFile(finalPath, chunkBuffer);
            await fsPromises.unlink(chunkPath); // chunk हटाएँ
        }
        
        return { finalPath: `/uploads/${fileName}` }; 
    }

    async deleteTempFile(fileId: string): Promise<void> {
        await this.initialize(); 
        const tempFiles = await fsPromises.readdir(TEMP_DIR);
        const chunkFilePattern = `${fileId}_chunk_`;

        for (const f of tempFiles) {
            if (f.startsWith(chunkFilePattern)) {
                await fsPromises.unlink(path.join(TEMP_DIR, f));
            }
        }
        console.log(`Cleaned up temporary files for ID: ${fileId}`);
    }
}