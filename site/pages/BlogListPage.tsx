import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, Timestamp } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../services/firebase';
import { Blog } from '../types';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const BlogListPage: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchBlogs = async () => {
      try {
        const blogsCollectionRef = collection(db, 'blogs');
        const q = query(blogsCollectionRef);
        const data = await getDocs(q);

        let fetchedBlogs = data.docs.map((doc) => ({ ...doc.data(), id: doc.id } as Blog));

        fetchedBlogs = fetchedBlogs
          .filter((blog) => blog.date)
          .sort((a, b) => {
            const dateA =
              a.date instanceof Timestamp ? a.date.toMillis() : new Date(a.date as string).getTime();
            const dateB =
              b.date instanceof Timestamp ? b.date.toMillis() : new Date(b.date as string).getTime();
            if (isNaN(dateA)) return 1;
            if (isNaN(dateB)) return -1;
            return dateB - dateA;
          });

        setBlogs(fetchedBlogs);
        setFilteredBlogs(fetchedBlogs);

        const cats = [
          'All',
          ...Array.from(new Set(fetchedBlogs.map((b) => b.category).filter(Boolean) as string[])),
        ];
        setCategories(cats);
      } catch (error) {
        console.error('Error fetching blogs: ', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    if (category === 'All') {
      setFilteredBlogs(blogs);
    } else {
      setFilteredBlogs(blogs.filter((blog) => blog.category === category));
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-160px)] px-6 md:px-8 pt-14 pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="pb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <div>
                <h1 className="text-4xl sm:text-5xl font-normal text-zinc-900 mb-2">
                  Essays &amp; <span className="text-primary italic">Blogs</span>
                </h1>
                <p className="text-lg text-zinc-500">
                  Notes on engineering, cinema, reading, and experiments.
                </p>
              </div>

              {categories.length > 1 && (
                <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 w-fit">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryClick(cat)}
                      className={`px-3 py-1.5 text-xs font-instrument-sans font-medium transition-colors whitespace-nowrap shrink-0 ${
                        selectedCategory === cat
                          ? 'bg-white text-zinc-900 shadow-sm'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-40">
                <div className="w-10 h-10 border-4 border-t-primary border-zinc-200 rounded-full animate-spin" />
              </div>
            ) : (
              <div className="border-t border-zinc-200">
                {filteredBlogs.length > 0 ? (
                  filteredBlogs.map((blog) => {
                    const date =
                      blog.date instanceof Timestamp
                        ? blog.date.toDate()
                        : new Date(blog.date as string);
                    const formattedDate = !isNaN(date.getTime())
                      ? date.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'Date not available';

                    return (
                      <Link
                        to={`/blog/${blog.id}`}
                        key={blog.id}
                        className="block border-b border-zinc-200 group transition-colors duration-300 hover:bg-zinc-50/75 py-6 px-2"
                      >
                        <div className="flex items-center gap-2 mb-1.5 text-sm font-instrument-sans text-zinc-500">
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
                        <h2 className="text-2xl sm:text-3xl font-normal text-zinc-800 group-hover:text-primary transition-colors duration-300">
                          {blog.title}
                        </h2>
                      </Link>
                    );
                  })
                ) : (
                  <p className="py-10 text-center text-zinc-500 italic text-xl">
                    No blog posts found.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default BlogListPage;
