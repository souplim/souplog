import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getCurrentUser } from '~/lib/auth';
import { formatDate } from '~/lib/date';
import { getPostImageUrl } from '~/lib/images';
import { getMenus } from '~/lib/menus';
import { getPostBySlug } from '~/lib/posts';
import { decodeSlugParam } from '~/lib/slugify';
import { PostAttachments } from '~/components/post/PostAttachments';
import { CommentList, CommentListSkeleton } from '~/components/post/CommentList';
import { DeletePostButton } from '~/components/post/DeletePostButton';
import { PostContent } from '~/components/post/PostContent';
import { PostGallery } from '~/components/post/PostGallery';
import { Badge } from '~/components/ui/badge';
import { EditIconLink } from '~/components/owner/OwnerActions';
import { PageEyebrow, PageTitle } from '~/components/page/PageHeading';

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  // RLS already returns null for a private post unless the viewer is the
  // owner — if `post` comes back, whoever is asking is allowed to see it, so
  // there's no reason to also gate on `is_public` here (that would only
  // break the owner's own tab title while previewing an unpublished draft).
  const post = await getPostBySlug(decodeSlugParam(slug));

  if (!post) {
    return { title: '글을 찾을 수 없습니다' };
  }

  return {
    title: post.title,
    description: post.excerpt || undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt || undefined,
      type: 'article',
      publishedTime: post.created_at,
      images: post.images.length > 0 ? post.images.map((image) => getPostImageUrl(image.path)) : undefined,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  // `getMenus` joins the batch unconditionally rather than waiting to see if
  // the post has a menu: it's request-cached and the Header has already asked
  // for it, so it costs nothing here but saves a round trip's wait when the
  // post does belong to one.
  const [post, user, menus] = await Promise.all([getPostBySlug(decodeSlugParam(slug)), getCurrentUser(), getMenus()]);

  // RLS already hides other people's private posts (getPostBySlug returns
  // null for them); this is a second line of defense against a page reached
  // through a stale cached link.
  if (!post) notFound();

  const menuName = post.menu_id ? menus.find((menu) => menu.id === post.menu_id)?.name : undefined;

  return (
    // 4rem/3.5rem subtract Header's h-16 and Footer's h-14 so short posts still fill the viewport without stretching <main> itself.
    <div className="mx-auto flex min-h-[calc(100dvh-4rem-3.5rem)] max-w-[var(--page-width)] flex-col px-4 py-[var(--space-xl)] sm:px-6">
      {/* w-full: mx-auto cancels the flex parent's stretch, so without it the
          header shrinks to fit the title and no longer lines up with the body. */}
      <header className="mx-auto mb-[var(--space-xl)] w-full max-w-[var(--content-width)]">
        {/* Owner state and tools share the eyebrow row, so the byline below stays the
            reader's: date only, the same height signed in or out. -my-1 keeps the
            32px icon buttons from stretching the row past the eyebrow's line. */}
        <div className="mb-[var(--space-2xs)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PageEyebrow className="mb-0">{menuName ?? '글'}</PageEyebrow>
            {user && !post.is_public && <Badge variant="outline">비공개</Badge>}
          </div>
          {user && (
            <div className="-my-1 flex items-center gap-1">
              <EditIconLink href={`/admin/posts/${post.id}/edit`} />
              <DeletePostButton postId={post.id} />
            </div>
          )}
        </div>
        <PageTitle size="headline">{post.title}</PageTitle>
        <p className="mt-3.5 text-xs tabular-nums text-muted-foreground">{formatDate(post.created_at)}</p>
      </header>

      {post.images.length > 0 && (
        <div className="mx-auto mb-8 w-full max-w-[var(--content-width)]">
          <PostGallery images={post.images} title={post.title} isPublic={post.is_public} />
        </div>
      )}

      <div className="mx-auto w-full max-w-[var(--content-width)]">
        <PostContent content={post.content} />
      </div>

      {post.attachments.length > 0 && (
        <div className="mx-auto mt-10 w-full max-w-[var(--content-width)]">
          <PostAttachments attachments={post.attachments} />
        </div>
      )}

      {post.is_public && (
        <div className="mx-auto mt-auto w-full max-w-[var(--content-width)]">
          {/* Comments need the post's id, so their query can only start once
              the post is in — streaming them keeps that second round trip
              from holding back the body above. */}
          <Suspense fallback={<CommentListSkeleton />}>
            <CommentList postId={post.id} postSlug={post.slug} isOwner={Boolean(user)} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
