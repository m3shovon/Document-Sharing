import { createUploadthing, type FileRouter } from "uploadthing/next";
import { createServerSupabaseClient } from "../../../lib/supabase/server"; // ← Only import server version here

const f = createUploadthing();

export const ourFileRouter = {
  documentUploader: f({
    "application/pdf": { maxFileSize: "16MB" },
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { maxFileSize: "16MB" },
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": { maxFileSize: "16MB" },
    "image/png": { maxFileSize: "8MB" },
    "image/jpeg": { maxFileSize: "8MB" },
  })
    .middleware(async () => {
      const supabase = createServerSupabaseClient();
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) throw new Error("Unauthorized");

      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.url };
    }),
} satisfies FileRouter;

export const { GET, POST } = f(ourFileRouter);