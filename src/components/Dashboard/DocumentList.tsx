'use client'

import { useState, useEffect } from 'react'
import { Button } from '../../components/ui/button'
import { UploadDropzone } from '../../lib/uploadthing'
import { Document } from '../../types'
import { formatFileSize, formatDate } from '../../lib/utils'
import { FileText, Download, Share2, Trash2, Copy, X } from 'lucide-react'
import toast from 'react-hot-toast'

interface DocumentListProps {
  folderId: string | null
  refreshTrigger: number
}

export default function DocumentList({ folderId, refreshTrigger }: DocumentListProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadingFiles, setUploadingFiles] = useState<string[]>([])

  useEffect(() => {
    fetchDocuments()
  }, [folderId, refreshTrigger])

  const fetchDocuments = async () => {
    setLoading(true)
    try {
      const url = folderId 
        ? `/api/documents?folder_id=${folderId}`
        : '/api/documents'
      
      const response = await fetch(url)
      if (!response.ok) throw new Error('Failed to fetch documents')
      
      const { documents } = await response.json()
      setDocuments(documents || [])
    } catch (error) {
      toast.error('Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  const handleUploadComplete = async (files: any[]) => {
    for (const file of files) {
      try {
        const response = await fetch('/api/documents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: file.name,
            file_url: file.url,
            file_size: file.size,
            file_type: file.type || 'application/octet-stream',
            folder_id: folderId,
          }),
        })

        if (!response.ok) throw new Error('Failed to save document')
      } catch (error) {
        toast.error(`Failed to save ${file.name}`)
      }
    }

    toast.success('Files uploaded successfully!')
    fetchDocuments()
  }

  const deleteDocument = async (documentId: string, documentName: string) => {
    if (!confirm(`Are you sure you want to delete "${documentName}"?`)) return

    try {
      const response = await fetch(`/api/documents?id=${documentId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete document')

      toast.success('Document deleted successfully!')
      fetchDocuments()
    } catch (error) {
      toast.error('Failed to delete document')
    }
  }

  const shareDocument = async (documentId: string) => {
    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: documentId,
          type: 'document',
        }),
      })

      if (!response.ok) throw new Error('Failed to create share link')

      const { shareUrl } = await response.json()
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Share link copied to clipboard!')
    } catch (error) {
      toast.error('Failed to create share link')
    }
  }

  const revokeShare = async (documentId: string) => {
    try {
      const response = await fetch('/api/share', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: documentId,
          type: 'document',
        }),
      })

      if (!response.ok) throw new Error('Failed to revoke share link')

      toast.success('Share link revoked!')
      fetchDocuments()
    } catch (error) {
      toast.error('Failed to revoke share link')
    }
  }

  const getFileIcon = (fileType: string) => {
    return <FileText className="h-8 w-8 text-blue-500" />
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading documents...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-4">
          {folderId ? 'Folder Documents' : 'All Documents'}
        </h1>
        
        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
          <UploadDropzone
            endpoint="documentUploader"
            onClientUploadComplete={handleUploadComplete}
            onUploadError={(error: Error) => {
              toast.error(`Upload failed: ${error.message}`)
            }}
            onUploadBegin={(name) => {
              setUploadingFiles(prev => [...prev, name])
            }}
            onDrop={(acceptedFiles) => {
              const fileNames = acceptedFiles.map(f => f.name)
              setUploadingFiles(fileNames)
            }}
          />
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No documents yet</h3>
          <p className="text-muted-foreground">
            Upload your first document using the area above
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-card"
            >
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-3">
                  {getFileIcon(doc.file_type)}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate" title={doc.name}>
                      {doc.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(doc.file_size)}
                    </p>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  {formatDate(doc.created_at)}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => window.open(doc.file_url, '_blank')}
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    
                    {doc.is_shared ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => revokeShare(doc.id)}
                        title="Revoke share"
                        className="text-orange-600 hover:text-orange-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => shareDocument(doc.id)}
                        title="Share"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteDocument(doc.id, doc.name)}
                    className="text-destructive hover:text-destructive"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {doc.is_shared && (
                  <div className="text-xs text-orange-600 font-medium">
                    🔗 Shared publicly
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}