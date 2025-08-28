'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Document, Folder } from '../../../types'
import { formatFileSize, formatDate } from '../../../lib/utils'
import { FileText, Download, Folder as FolderIcon, ExternalLink } from 'lucide-react'
import { Button } from '../../../components/ui/button'
import Link from 'next/link'

export default function SharePage() {
  const { shareId } = useParams()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (shareId) {
      fetchSharedContent()
    }
  }, [shareId])

  const fetchSharedContent = async () => {
    try {
      const response = await fetch(`/api/share?shareId=${shareId}`)
      
      if (!response.ok) {
        throw new Error('Shared content not found')
      }
      
      const result = await response.json()
      setData(result)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getFileIcon = (fileType: string) => {
    return <FileText className="h-8 w-8 text-blue-500" />
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading shared content...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Content Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The shared link you're looking for doesn't exist or has been revoked.
          </p>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">Document Platform</h1>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span>Shared Content</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {data.type === 'document' ? (
          // Single Document View
          <div className="max-w-2xl mx-auto">
            <div className="border rounded-lg p-8 bg-card">
              <div className="flex items-center space-x-4 mb-6">
                {getFileIcon(data.data.file_type)}
                <div>
                  <h1 className="text-2xl font-bold">{data.data.name}</h1>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-2">
                    <span>{formatFileSize(data.data.file_size)}</span>
                    <span>•</span>
                    <span>Shared on {formatDate(data.data.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <Button
                  onClick={() => window.open(data.data.file_url, '_blank')}
                  className="flex-1"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Document
                </Button>
                <Button
                  variant="outline"
                  onClick={() => window.open(data.data.file_url, '_blank')}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          // Folder View
          <div>
            <div className="flex items-center space-x-3 mb-8">
              <FolderIcon className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold">{data.data.name}</h1>
                <p className="text-muted-foreground">
                  Shared folder • {data.documents?.length || 0} documents
                </p>
              </div>
            </div>

            {!data.documents || data.documents.length === 0 ? (
              <div className="text-center py-12">
                <FolderIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Empty Folder</h3>
                <p className="text-muted-foreground">
                  This folder doesn't contain any documents yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data.documents.map((doc: Document) => (
                  <div
                    key={doc.id}
                    className="border rounded-lg p-6 hover:shadow-md transition-shadow bg-card"
                  >
                    <div className="flex flex-col space-y-4">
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

                      <Button
                        size="sm"
                        onClick={() => window.open(doc.file_url, '_blank')}
                        className="w-full"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="text-center mt-12">
          <Link href="/">
            <Button variant="outline">
              Create Your Own Account
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}