import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Blog } from '../types';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const BlogPage: React.FC = () => {
  const { blogId } = useParams<{ blogId: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setCoverFailed(false);
    const fetchBlog = async () => {
      if (!blogId) {
        setError('Blog ID is missing.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const blogDocRef = doc(db, 'blogs', blogId);
        const blogDoc = await getDoc(blogDocRef);
        if (blogDoc.exists()) {
          setBlog({ ...blogDoc.data(), id: blogDoc.id } as Blog);
        } else {
          setError('Blog post not found.');
        }
      } catch (e) {
        console.error('Failed to load the blog post.', e);
        setError('Failed to load the blog post.');
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [blogId]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-[calc(100vh-160px)] flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-t-primary border-zinc-200 rounded-full animate-spin" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-[calc(100vh-160px)] flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-2xl text-red-500 mb-4">{error}</h1>
          <Link to="/blog" className="text-primary hover:underline text-lg italic">
            Back to all posts
          </Link>
        </div>
      </>
    );
  }

  if (!blog) {
    return null;
  }

  const date = blog.date instanceof Timestamp ? blog.date.toDate() : new Date(blog.date as string);
  const formattedDate = !isNaN(date.getTime())
    ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Date not available';

  const hasCoverImage = Boolean(blog.imageUrl && blog.imageUrl.trim().length > 0 && !coverFailed);

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-160px)] px-6 md:px-8 pt-14 pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <Link
              to="/blog"
              className="text-zinc-500 hover:text-primary transition-colors inline-flex items-center gap-1.5 text-lg italic"
            >
              &larr; all posts
            </Link>
          </div>

          <article className="bg-white w-full">
            <header className="mb-10 text-center pb-8 border-b border-zinc-100">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-normal text-zinc-900 mb-4 [text-wrap:balance]">
                {blog.title}
              </h1>
              <div className="flex justify-center items-center gap-2 text-base font-instrument-sans text-zinc-500">
                <span>{formattedDate}</span>
                {blog.category && (
                  <>
                    <span aria-hidden="true" className="text-zinc-300">
                      &middot;
                    </span>
                    <span className="text-primary font-medium">{blog.category}</span>
                  </>
                )}
              </div>
            </header>

            {hasCoverImage && (
              <div className="mb-10">
                <img
                  src={blog.imageUrl}
                  alt={blog.title}
                  referrerPolicy="no-referrer"
                  onError={() => setCoverFailed(true)}
                  className="w-full h-auto max-h-[600px] object-cover shadow-md"
                />
              </div>
            )}

            <div
              className="prose prose-lg max-w-none prose-headings:font-instrument-serif prose-headings:text-zinc-900 prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-hr:my-12 font-instrument-sans text-zinc-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default BlogPage;
