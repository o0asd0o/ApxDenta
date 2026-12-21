import { z } from 'zod';

import { badRequest } from '@/server/common/errors';
import s3Client from '@/server/common/lib/s3-client';
import type { HandlerType } from '@/server/types';

const inputSchema = z.instanceof(FormData);

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  const files: Record<string, File> = {};

  for (const [key, value] of input.entries()) {
    const entry: unknown = value;

    if (entry instanceof File) {
      files[key] = entry;
    }
  }

  const uploadedFile = files.file;

  if (!uploadedFile) {
    throw badRequest('fileRequired', 'No file found in the form data');
  }

  const { name, type: mimetype, size: fileSize } = uploadedFile;
  const arrayBuffer = await uploadedFile.arrayBuffer();

  const buffer = Buffer.from(arrayBuffer);

  const randomName = crypto.randomUUID();

  await s3Client.uploadFile(buffer, randomName, mimetype);

  const file = await ctx.db
    .insertInto('File')
    .values({
      name,
      url: randomName,
      type: mimetype,
      size: fileSize,
    })
    .returning('id')
    .executeTakeFirstOrThrow();

  return {
    status: 'SUCCESS' as const,
    data: { fileName: name, fileUrl: randomName, id: file.id },
  };
};

export { handler, inputSchema };
