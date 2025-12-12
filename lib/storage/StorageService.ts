export interface IStorageService {
    saveChunk(
        chunk: Buffer, 
        fileName: string, 
        chunkIndex: number, 
        totalChunks: number, 
        fileId: string
    ): Promise<void>;

    finalizeFile(
        fileName: string, 
        fileId: string
    ): Promise<{ finalPath: string }>;

    deleteTempFile(fileId: string): Promise<void>;
}