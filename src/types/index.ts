export interface Folder {
  id: string
  name: string
  user_id: string
  parent_folder_id: string | null
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  name: string
  file_url: string
  file_size: number
  file_type: string
  folder_id: string | null
  user_id: string
  created_at: string
  updated_at: string
  is_shared: boolean
  share_id: string | null
}

export interface User {
  id: string
  email: string
  created_at: string
}

export interface ShareableItem {
  type: 'document' | 'folder'
  id: string
  share_id: string
  data: Document | Folder
}