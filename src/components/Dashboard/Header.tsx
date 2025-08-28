'use client'

import { Button } from '../../components/ui/button'
import { LogOut, User, Share2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface HeaderProps {
  user: any
  selectedFolderId: string | null
}

export default function Header({ user, selectedFolderId }: HeaderProps) {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      toast.success('Logged out successfully!')
      router.push('/')
    } catch (error: any) {
      toast.error('Failed to logout')
    }
  }

  const shareCurrentFolder = async () => {
    if (!selectedFolderId) {
      toast.error('Please select a folder to share')
      return
    }

    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedFolderId,
          type: 'folder',
        }),
      })

      if (!response.ok) throw new Error('Failed to create share link')

      const { shareUrl } = await response.json()
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Folder share link copied to clipboard!')
    } catch (error) {
      toast.error('Failed to create share link')
    }
  }

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold">Document Platform</h1>
          {selectedFolderId && (
            <Button size="sm" variant="outline" onClick={shareCurrentFolder}>
              <Share2 className="h-4 w-4 mr-2" />
              Share Folder
            </Button>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm">
            <User className="h-4 w-4" />
            <span className="text-muted-foreground">{user.email}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}