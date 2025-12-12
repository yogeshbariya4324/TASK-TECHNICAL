import { NextRequest, NextResponse } from 'next/server';
import { StorageService } from '@/lib/storage'; 
import * as crypto from 'crypto'; 

export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
    
    const formData = await request.formData();
    const file = formData.get('chunk') as Blob | null; 
    const fileName = formData.get('fileName') as string;
    const fileId = formData.get('fileId') as string; 
    const chunkIndex = parseInt(formData.get('chunkIndex') as string, 10);
    const totalChunks = parseInt(formData.get('totalChunks') as string, 10);

    if (!file || !fileName || !fileId || isNaN(chunkIndex) || isNaN(totalChunks)) {
        return NextResponse.json({ 
            success: false, 
            message: 'Missing required chunk metadata or file data.' 
        }, { status: 400 });
    }

    try {
        const chunkBuffer = Buffer.from(await file.arrayBuffer());
        await StorageService.saveChunk(
            chunkBuffer,
            fileName,
            chunkIndex,
            totalChunks,
            fileId
        );

        if (chunkIndex === totalChunks - 1) {
            
            const { finalPath } = await StorageService.finalizeFile(fileName, fileId);

            console.log(`File assembly complete for ID: ${fileId}. Path: ${finalPath}`);
            
            return NextResponse.json({ 
                success: true, 
                message: 'Upload and assembly complete.', 
                finalPath 
            }, { status: 200 });
        }
        
        return NextResponse.json({ 
            success: true, 
            message: `Chunk ${chunkIndex + 1}/${totalChunks} uploaded successfully.` 
        }, { status: 200 });

    } catch (error) {
        console.error('Error during chunk upload or assembly:', error);
        
        return NextResponse.json({ 
            success: false, 
            message: 'Internal Server Error during file processing.' 
        }, { status: 500 });
    }
}