'use client';

import React, { useState, useCallback, useMemo } from 'react';
import * as crypto from 'crypto';

const CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB


export default function FileUploadModulePage() {
    
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    
    const [previewUrl, setPreviewUrl] = useState<string | null>(null); 
    const [uploadProgress, setUploadProgress] = useState<number>(0); 
    const [isUploading, setIsUploading] = useState<boolean>(false);

    const fileInputRef = React.useRef<HTMLInputElement>(null);


    const handleUpload = async () => {
        if (!file) return;

        setIsUploading(true);
        setUploadProgress(0);
        setUploadError(null);

        const fileId = crypto.randomBytes(16).toString('hex');
        
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
        let uploadedChunks = 0;

        console.log(`Starting chunked upload for file: ${file.name} (ID: ${fileId})`);
        console.log(`Total Chunks: ${totalChunks}`);
        
        try {
            for (let i = 0; i < totalChunks; i++) {
                const start = i * CHUNK_SIZE;
                const end = Math.min(start + CHUNK_SIZE, file.size);
                
                const chunk = file.slice(start, end);

                const formData = new FormData();
                formData.append('chunk', chunk, file.name); 
                formData.append('fileName', file.name);
                formData.append('fileId', fileId);
                formData.append('chunkIndex', i.toString());
                formData.append('totalChunks', totalChunks.toString());

                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error(`Chunk ${i + 1} upload failed with status: ${response.status}`);
                }

                const result = await response.json();

                if (!result.success) {
                    throw new Error(`Server failed to process chunk ${i + 1}.`);
                }

                uploadedChunks++;
                const newProgress = Math.round((uploadedChunks / totalChunks) * 100);
                setUploadProgress(newProgress);
                
                console.log(result.message);
            }

            alert(`File ${file.name} uploaded and assembled successfully!`);
            setFile(null); 
            setPreviewUrl(null);
            setUploadProgress(100);
            
        } catch (error) {
            console.error("Chunked Upload Failed:", error);
            setUploadError(`Upload failed: ${(error as Error).message}`);
            setUploadProgress(0);
        } finally {
            setIsUploading(false);
        }
    };

    const handleButtonClick = () => { 
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement> | React.DragEvent<HTMLDivElement>) => {
        setUploadError(null);
        setUploadProgress(0); 
        setPreviewUrl(null);  
        
        let files: FileList | null = null;
        
        if ('target' in event) {
            files = (event as React.ChangeEvent<HTMLInputElement>).target.files;
        } 
        else if ('dataTransfer' in event) {
            files = (event as React.DragEvent<HTMLDivElement>).dataTransfer.files;
        }

        if (files && files.length > 0) {
            const selectedFile = files[0];
            
            if (files.length > 1) {
                setUploadError("Please select only one file for chunked upload demonstration.");
                setFile(null);
                return;
            }

            if (selectedFile.size > 50 * 1024 * 1024) { 
                 setUploadError("File size exceeds 50MB limit.");
                 setFile(null);
                 return;
            }
            
            setFile(selectedFile);
            
            if (selectedFile.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setPreviewUrl(reader.result as string);
                };
                reader.readAsDataURL(selectedFile);
            } else {
                setPreviewUrl('generic');
            }
        }
    };
    
    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); 
    e.stopPropagation();
    
}, []);

    const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => { 
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
     }, []);
    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
         e.preventDefault();
            e.stopPropagation();
       setIsDragging(false);
     }, []);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        handleFileChange(e);
    }, [handleFileChange]);

    const dropZoneStyle = useMemo(() => ({
        ...styles.dropZone,
        borderColor: isDragging ? '#007bff' : '#ccc',
        backgroundColor: isDragging ? '#f0f8ff' : '#ffffff',
    }), [isDragging]);

    return (
        <div style={styles.container}>
            <h1> File Upload Module </h1>
            <p>Drag & drop or select a file to begin chunked upload.</p>

            {uploadError && <p style={styles.errorText}>Error: {uploadError}</p>}
           
            <div 
                style={dropZoneStyle}
                onDragOver={handleDragOver}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    disabled={isUploading} // अपलोड के दौरान डिसेबल करें
                />
                
                <p style={{ margin: '10px 0', color: isDragging ? '#007bff' : '#6c757d' }}>
                    {isDragging ? "Drop your file here!" : "Drag & drop file here"}
                </p>
                
                <span style={{color: '#6c757d'}}>OR</span>
                
                <button 
                    onClick={handleButtonClick} 
                    style={styles.selectButton}
                    disabled={isUploading}
                >
                    Browse Files
                </button>
            </div>

            {uploadError && <p style={styles.errorText}>Error: {uploadError}</p>}
            
            {file && (
                <div style={styles.filePreview}>
                    
                    <div style={styles.previewContainer}>
                        {previewUrl === 'generic' ? (
                            <div style={styles.genericIcon}>📄</div>
                        ) : (
                            previewUrl && <img src={previewUrl} alt="File Preview" style={styles.previewImage} />
                        )}

                        <div style={styles.detailsContainer}>
                            <h3>{file.name}</h3>
                            <p style={styles.detailText}>
                                **Size:** {(file.size / (1024 * 1024)).toFixed(2)} MB <br/>
                                **Type:** {file.type || 'N/A'}
                            </p>
                        </div>
                    </div>
                    
                    <div style={styles.progressBarContainer}>
                        <div style={{ ...styles.progressBar, width: `${uploadProgress}%` }}>
                            {uploadProgress > 0 && <span>{uploadProgress}%</span>}
                        </div>
                    </div>
                    
                    <button 
                        onClick={handleUpload} 
                        style={{...styles.uploadButton, backgroundColor: isUploading ? '#6c757d' : '#28a745'}}
                        disabled={isUploading || uploadProgress === 100}
                    >
                        {isUploading ? `Uploading (${uploadProgress}%)` : (uploadProgress === 100 ? 'Upload Complete' : 'Start Mock Upload')}
                    </button>
                </div>
            )}
        </div>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    container: { padding: '30px' },
    dropZone: {
        border: '3px dashed #ccc',
        borderRadius: '10px',
        padding: '50px 20px',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'all 0.2s',
        marginBottom: '20px',
    },
    selectButton: {
        padding: '10px 20px',
        border: 'none',
        borderRadius: '5px',
        backgroundColor: '#007bff',
        color: 'white',
        cursor: 'pointer',
        fontSize: '1rem',
        marginTop: '10px',
    },
    errorText: {
        color: 'red',
        fontWeight: 'bold',
        marginTop: '10px'
    },

    filePreview: {
        marginTop: '20px',
        padding: '20px',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
    },
    previewContainer: {
        display: 'flex',
        alignItems: 'center',
        marginBottom: '15px',
        width: '100%',
        gap: '20px'
    },
    previewImage: {
        width: '100px',
        height: '100px',
        objectFit: 'cover',
        borderRadius: '4px',
        border: '1px solid #ddd'
    },
    genericIcon: {
        width: '100px',
        height: '100px',
        backgroundColor: '#e6e6e6',
        borderRadius: '4px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '3rem'
    },
    detailsContainer: {
        flexGrow: 1,
        textAlign: 'left'
    },
    detailText: {
        fontSize: '0.9rem',
        color: '#6c757d'
    },
    progressBarContainer: {
        width: '100%',
        backgroundColor: '#e9ecef',
        borderRadius: '5px',
        overflow: 'hidden',
        margin: '15px 0'
    },
    progressBar: {
        height: '25px',
        backgroundColor: '#007bff',
        color: 'white',
        textAlign: 'center',
        lineHeight: '25px',
        transition: 'width 0.5s ease',
        fontSize: '0.8rem',
        fontWeight: 'bold'
    },
    uploadButton: {
        padding: '10px 30px',
        border: 'none',
        borderRadius: '5px',
        color: 'white',
        cursor: 'pointer',
        fontSize: '1rem',
        transition: 'background-color 0.2s',
    }
};