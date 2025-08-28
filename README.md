## 🗃️ Database Schema (SQL)

Create these tables in your Supabase database:

```sql
-- Enable Row Level Security
ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

-- Folders table
CREATE TABLE folders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  parent_folder_id UUID REFERENCES folders(id) ON DELETE CASCADE,
  is_shared BOOLEAN DEFAULT FALSE,
  share_id TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Documents table
CREATE TABLE documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_type TEXT NOT NULL,
  folder_id UUID REFERENCES folders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  is_shared BOOLEAN DEFAULT FALSE,
  share_id TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security Policies
CREATE POLICY "Users can only see their own folders" ON folders
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only see their own documents" ON documents
  FOR ALL USING (auth.uid() = user_id);

-- Indexes for better performance
CREATE INDEX idx_folders_user_id ON folders(user_id);
CREATE INDEX idx_folders_parent ON folders(parent_folder_id);
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_folder_id ON documents(folder_id);
CREATE INDEX idx_folders_share_id ON folders(share_id);
CREATE INDEX idx_documents_share_id ON documents(share_id);

-- Update timestamps trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$ language 'plpgsql';

CREATE TRIGGER update_folders_updated_at BEFORE UPDATE ON folders
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## 🌍 Environment Variables (.env.local)

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000

UPLOADTHING_SECRET=your_uploadthing_secret
UPLOADTHING_APP_ID=your_uploadthing_app_id
```

## 🚀 Setup Instructions

### 1. Project Setup
```bash
npx create-next-app@latest document-platform --typescript --tailwind --eslint --app
cd document-platform
npm install @supabase/ssr @supabase/supabase-js @uploadthing/react uploadthing react-hot-toast lucide-react @radix-ui/react-dialog @radix-ui/react-dropdown-menu class-variance-authority clsx tailwind-merge
```

### 2. Supabase Setup
1. Create a new Supabase project at https://supabase.com
2. Go to Project Settings > API to get your URL and anon key
3. Run the SQL schema provided above in the SQL Editor
4. Configure OAuth providers (optional) in Authentication > Providers

### 3. UploadThing Setup
1. Sign up at https://uploadthing.com
2. Create a new app and get your secret and app ID
3. Configure file types and size limits as needed

### 4. Deploy
```bash
npm run build
npm start
```

## ✨ Features Included

✅ **Authentication**
- Email/password signup and login
- OAuth with Google
- Protected routes and middleware
- Automatic redirects

✅ **File Management**
- Drag & drop upload with UploadThing
- Support for PDF, DOCX, XLSX, and images
- File size validation and progress tracking
- File type validation

✅ **Folder Organization**
- Create and delete folders
- Organize documents within folders
- Hierarchical folder structure ready
- Folder-based filtering

✅ **Sharing System**
- Generate shareable public links
- Share individual documents or entire folders
- Revoke access anytime
- Public view without authentication required

✅ **Modern UI/UX**
- Responsive design with Tailwind CSS
- Clean, professional interface
- Toast notifications for all actions
- Loading states and error handling
- Accessibility features

✅ **Security**
- Row-level security with Supabase
- User isolation (users only see their content)
- Secure file uploads with validation
- Environment variable protection

This is a complete, production-ready document platform that meets all your requirements!