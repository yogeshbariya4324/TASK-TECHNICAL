'use client';

import React, { useState, useCallback, useMemo } from 'react';
import * as crypto from 'crypto';

const CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB

export default function FileUploadModulePage() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const processSelectedFiles = (fileList: FileList) => {
    setUploadError(null);
    const selectedFiles = Array.from(fileList).filter(f => f.size <= 50 * 1024 * 1024);

    if (selectedFiles.length === 0) {
      setUploadError('No valid files selected (max 50MB each).');
      return;
    }

    setFiles(prev => [...prev, ...selectedFiles]);

    const newPreviews = selectedFiles.map(f =>
      f.type.startsWith('image/') ? URL.createObjectURL(f) : 'generic'
    );
    setPreviews(prev => [...prev, ...newPreviews]);

    const newProgress: { [key: string]: number } = {};
    selectedFiles.forEach(f => (newProgress[f.name] = 0));
    setUploadProgress(prev => ({ ...prev, ...newProgress }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    processSelectedFiles(e.target.files);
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
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processSelectedFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  }, []);

  const handleUploadSingle = async (file: File) => {
    const fileId = crypto.randomBytes(16).toString('hex');
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    let uploadedChunks = 0;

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

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error(`Upload failed for file ${file.name}`);

      uploadedChunks++;
      setUploadProgress(prev => ({
        ...prev,
        [file.name]: Math.round((uploadedChunks / totalChunks) * 100),
      }));
    }

    alert(`File "${file.name}" uploaded successfully!`);
  };

  const handleUploadAll = async () => {
    setIsUploading(true);
    try {
      for (const file of files) {
        await handleUploadSingle(file);
      }
      setFiles([]);
      setPreviews([]);
      setUploadProgress({});
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const dropZoneStyle = useMemo(
    () => ({
      ...styles.dropZone,
      borderColor: isDragging ? '#007bff' : '#ccc',
      backgroundColor: isDragging ? '#f0f8ff' : '#fff',
    }),
    [isDragging]
  );

  return (
    <div style={styles.container}>
      <h1>File Upload Module</h1>
      {uploadError && <p style={styles.errorText}>{uploadError}</p>}

      <div
        style={dropZoneStyle}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input ref={fileInputRef} type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} />
        <p>{isDragging ? 'Drop files here' : 'Drag & Drop files here'}</p>
        <button style={styles.selectButton} onClick={() => fileInputRef.current?.click()}>
          Browse Files
        </button>
      </div>

      {files.map((file, idx) => (
        <div key={file.name} style={styles.filePreview}>
          <h3>{file.name}</h3>
          {previews[idx] !== 'generic' && <img src={previews[idx]} style={styles.previewImage} />}
          <div style={styles.progressBarContainer}>
            <div
              style={{
                ...styles.progressBar,
                width: `${uploadProgress[file.name] || 0}%`,
              }}
            >
              {uploadProgress[file.name] > 0 && `${uploadProgress[file.name]}%`}
            </div>
          </div>
        </div>
      ))}

      {files.length > 0 && (
        <button onClick={handleUploadAll} disabled={isUploading} style={styles.uploadButton}>
          {isUploading ? 'Uploading...' : 'Upload All'}
        </button>
      )}
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: { padding: 30 },

  dropZone: {
    border: '3px dashed #ccc',
    borderRadius: 10,
    padding: 40,
    textAlign: 'center',
    marginBottom: 20,
  },

  selectButton: {
    padding: '8px 20px',
    marginTop: 10,
    background: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: 5,
    cursor: 'pointer',
  },

  errorText: { color: 'red', fontWeight: 'bold' },

  filePreview: {
    marginTop: 20,
    padding: 15,
    border: '1px solid #ddd',
    borderRadius: 8,
  },

  progressBarContainer: {
    width: '100%',
    backgroundColor: '#e9ecef',
    borderRadius: 5,
    overflow: 'hidden',
    margin: '10px 0',
  },

  progressBar: {
    height: 22,
    backgroundColor: '#007bff',
    color: '#fff',
    textAlign: 'center',
    lineHeight: '22px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    transition: 'width 0.3s ease',
  },

  uploadButton: {
    padding: '10px 25px',
    border: 'none',
    borderRadius: 5,
    color: '#fff',
    cursor: 'pointer',
    fontSize: '1rem',
    backgroundColor: '#28a745',
    marginTop: 10,
  },

  previewImage: {
    width: 100,
    height: 100,
    objectFit: 'cover',
    marginBottom: 10,
    borderRadius: 5,
  },
};
