import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '../../../lib/supabase'
import { generateShareId } from '../../../lib/utils'

export async function POST(request: NextRequest) {
  const supabase = createServerSupabaseClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, type } = await request.json()
  const shareId = generateShareId()

  if (type === 'document') {
    const { error } = await supabase
      .from('documents')
      .update({ is_shared: true, share_id: shareId })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  } else if (type === 'folder') {
    const { error } = await supabase
      .from('folders')
      .update({ is_shared: true, share_id: shareId })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  }

  return NextResponse.json({ shareId, shareUrl: `${process.env.NEXT_PUBLIC_APP_URL}/share/${shareId}` })
}

export async function DELETE(request: NextRequest) {
  const supabase = createServerSupabaseClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, type } = await request.json()

  if (type === 'document') {
    const { error } = await supabase
      .from('documents')
      .update({ is_shared: false, share_id: null })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  } else if (type === 'folder') {
    const { error } = await supabase
      .from('folders')
      .update({ is_shared: false, share_id: null })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  }

  return NextResponse.json({ success: true })
}

export async function GET(request: NextRequest) {
  const supabase = createServerSupabaseClient()
  const { searchParams } = new URL(request.url)
  const shareId = searchParams.get('shareId')

  if (!shareId) {
    return NextResponse.json({ error: 'Share ID required' }, { status: 400 })
  }

  // Check documents first
  const { data: document } = await supabase
    .from('documents')
    .select('*')
    .eq('share_id', shareId)
    .eq('is_shared', true)
    .single()

  if (document) {
    return NextResponse.json({ type: 'document', data: document })
  }

  // Check folders
  const { data: folder } = await supabase
    .from('folders')
    .select('*')
    .eq('share_id', shareId)
    .eq('is_shared', true)
    .single()

  if (folder) {
    // Get documents in this folder
    const { data: documents } = await supabase
      .from('documents')
      .select('*')
      .eq('folder_id', folder.id)
      .order('created_at', { ascending: false })

    return NextResponse.json({ type: 'folder', data: folder, documents })
  }

  return NextResponse.json({ error: 'Shared item not found' }, { status: 404 })
}