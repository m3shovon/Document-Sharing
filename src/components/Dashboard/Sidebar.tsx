'use client'

import { useState, useEffect } from 'react'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { Folder, FolderOpen, Plus, Trash2, Home } from 'lucide-react'
import { Folder as FolderType } from '../../types'
import toast from 'react-hot-toast'

interface SidebarProps {
  selectedFolderId: string | null
  onFolderSelect: (folderId: string | null) => void
  onRefresh: () => void
}

export default function Sidebar({ selectedFolderId, onFolderSelect, onRefresh }: SidebarProps) {
  const [folders, setFolders] = useState<FolderType[]>([])
  const [newFolderName, setNewFolderName] = useState('')
  const [loading, setLoading] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    fetchFolders()
  }, [])

  const fetchFolders = async () => {
    try {
      const response = await fetch('/api/folders')
      if (!response.ok) throw new Error('Failed to fetch folders')
      
      const { folders } = await response.json()
      setFolders(folders || [])
    } catch (error) {
      toast.error('Failed to load folders')
    }
  }

  const createFolder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFolderName.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newFolderName.trim(),
          parent_folder_id: null,
        }),
      })

      if (!response.ok) throw new Error('Failed to create folder')

      toast.success('Folder created successfully!')
      setNewFolderName('')
      setIsDialogOpen(false)
      fetchFolders()
      onRefresh()
    } catch (error) {
      toast.error('Failed to create folder')
    } finally {
      setLoading(false)
    }
  }

  const deleteFolder = async (folderId: string, folderName: string) => {
    if (!confirm(`Are you sure you want to delete "${folderName}"?`)) return

    try {
      const response = await fetch(`/api/folders?id=${folderId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete folder')

      toast.success('Folder deleted successfully!')
      if (selectedFolderId === folderId) {
        onFolderSelect(null)
      }
      fetchFolders()
      onRefresh()
    } catch (error) {
      toast.error('Failed to delete folder')
    }
  }

  return (
    <div className="w-64 border-r bg-muted/10 h-full">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Folders</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="ghost">
                <Plus className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Folder</DialogTitle>
              </DialogHeader>
              <form onSubmit={createFolder} className="space-y-4">
                <Input
                  placeholder="Folder name"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  required
                />
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Creating...' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-1">
          <button
            onClick={() => onFolderSelect(null)}
            className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-left hover:bg-accent ${
              selectedFolderId === null ? 'bg-accent' : ''
            }`}
          >
            <Home className="h-4 w-4" />
            <span>All Documents</span>
          </button>

          {folders.map((folder) => (
            <div key={folder.id} className="group flex items-center">
              <button
                onClick={() => onFolderSelect(folder.id)}
                className={`flex-1 flex items-center space-x-2 px-3 py-2 rounded-lg text-left hover:bg-accent ${
                  selectedFolderId === folder.id ? 'bg-accent' : ''
                }`}
              >
                {selectedFolderId === folder.id ? (
                  <FolderOpen className="h-4 w-4" />
                ) : (
                  <Folder className="h-4 w-4" />
                )}
                <span className="truncate">{folder.name}</span>
              </button>
              <Button
                size="sm"
                variant="ghost"
                className="opacity-0 group-hover:opacity-100 h-8 w-8 p-0"
                onClick={() => deleteFolder(folder.id, folder.name)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}