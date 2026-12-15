import React, { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  getDocs,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp,
  Timestamp,
  deleteDoc,
} from 'firebase/firestore';
import * as fbAuth from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { Link, useNavigate } from 'react-router-dom';
import { Blog, Picture } from '../types';

type AdminTab = 'blogs' | 'pictures';

const AdminBlogPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('blogs');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  // Blog state
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isLoadingBlogs, setIsLoadingBlogs] = useState(true);
  const [confirmDeleteBlogId, setConfirmDeleteBlogId] = useState<string | null>(null);

  // Picture state
  const [pictures, setPictures] = useState<Picture[]>([]);
  const [picTitle, setPicTitle] = useState('');
  const [picImageUrl, setPicImageUrl] = useState('');
  const [picCaption, setPicCaption] = useState('');
  const [picLocation, setPicLocation] = useState('');
  const [picDate, setPicDate] = useState('');
  const [picCamera, setPicCamera] = useState('');
  const [picCategory, setPicCategory] = useState('');
  const [editingPicture, setEditingPicture] = useState<Picture | null>(null);
  const [isLoadingPictures, setIsLoadingPictures] = useState(true);
  const [confirmDeletePicId, setConfirmDeletePicId] = useState<string | null>(null);

  const navigate = useNavigate();

  const fetchBlogs = useCallback(async () => {
    setIsLoadingBlogs(true);
    try {
      const q = query(collection(db, 'blogs'));
      const data = await getDocs(q);
      let fetchedBlogs = data.docs.map((d) => ({ ...d.data(), id: d.id } as Blog));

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
    } catch (err) {
      console.error('Error loading blogs:', err);
      setStatusError('Could not load blogs from Firestore.');
    } finally {
      setIsLoadingBlogs(false);
    }
  }, []);

  const fetchPictures = useCallback(async () => {
    setIsLoadingPictures(true);
    try {
      const q = query(collection(db, 'pictures'));
      const data = await getDocs(q);
      const fetchedPictures = data.docs.map((d) => ({ ...d.data(), id: d.id } as Picture));
      fetchedPictures.sort((a, b) => {
        const dateA = a.date
          ? a.date instanceof Timestamp
            ? a.date.toMillis()
            : new Date(a.date as string).getTime()
          : 0;
        const dateB = b.date
          ? b.date instanceof Timestamp
            ? b.date.toMillis()
            : new Date(b.date as string).getTime()
          : 0;
        return (isNaN(dateB) ? 0 : dateB) - (isNaN(dateA) ? 0 : dateA);
      });
      setPictures(fetchedPictures);
    } catch {
      // Rules for pictures collection might not be configured yet in Firebase Console
      setPictures([]);
    } finally {
      setIsLoadingPictures(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
    fetchPictures();
  }, [fetchBlogs, fetchPictures]);

  const handleBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusError(null);
    setStatusSuccess(null);

    const payload = {
      title: title.trim(),
      date,
      imageUrl: imageUrl.trim(),
      content,
      category: category.trim(),
    };

    try {
      if (editingBlog) {
        await updateDoc(doc(db, 'blogs', editingBlog.id), payload);
        setEditingBlog(null);
        setStatusSuccess('Blog post updated.');
      } else {
        await addDoc(collection(db, 'blogs'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        setStatusSuccess('Blog post published.');
      }
      setTitle('');
      setDate('');
      setImageUrl('');
      setContent('');
      setCategory('');
      fetchBlogs();
    } catch (err) {
      console.error('Error saving blog:', err);
      setStatusError('Failed to save blog post. Check Firestore permissions.');
    }
  };

  const handleEditBlog = (blog: Blog) => {
    setEditingBlog(blog);
    setTitle(blog.title);

    let dateValue = '';
    if (blog.date) {
      const dateObj =
        blog.date instanceof Timestamp ? blog.date.toDate() : new Date(blog.date as string);
      if (!isNaN(dateObj.getTime())) {
        dateValue = dateObj.toISOString().split('T')[0];
      }
    }
    setDate(dateValue);
    setImageUrl(blog.imageUrl || '');
    setContent(blog.content);
    setCategory(blog.category || '');
    setStatusError(null);
    setStatusSuccess(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteBlog = async (id: string) => {
    setStatusError(null);
    setStatusSuccess(null);
    try {
      await deleteDoc(doc(db, 'blogs', id));
      setConfirmDeleteBlogId(null);
      setStatusSuccess('Blog post deleted.');
      fetchBlogs();
    } catch (err) {
      console.error('Error deleting blog:', err);
      setStatusError('Failed to delete blog post.');
    }
  };

  const cancelBlogEdit = () => {
    setEditingBlog(null);
    setTitle('');
    setDate('');
    setImageUrl('');
    setContent('');
    setCategory('');
  };

  const handlePictureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusError(null);
    setStatusSuccess(null);

    const payload = {
      title: picTitle.trim(),
      imageUrl: picImageUrl.trim(),
      caption: picCaption.trim(),
      location: picLocation.trim(),
      date: picDate,
      camera: picCamera.trim(),
      category: picCategory.trim() || 'Photography',
    };

    try {
      if (editingPicture) {
        await updateDoc(doc(db, 'pictures', editingPicture.id), payload);
        setEditingPicture(null);
        setStatusSuccess('Picture updated.');
      } else {
        await addDoc(collection(db, 'pictures'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        setStatusSuccess('Picture added to gallery.');
      }
      setPicTitle('');
      setPicImageUrl('');
      setPicCaption('');
      setPicLocation('');
      setPicDate('');
      setPicCamera('');
      setPicCategory('');
      fetchPictures();
    } catch (err) {
      console.error('Error saving picture:', err);
      setStatusError(
        'Failed to save picture. Ensure the "pictures" collection is allowed in your Firestore rules.'
      );
    }
  };

  const handleEditPicture = (pic: Picture) => {
    setEditingPicture(pic);
    setPicTitle(pic.title);
    setPicImageUrl(pic.imageUrl);
    setPicCaption(pic.caption || '');
    setPicLocation(pic.location || '');
    let dateValue = '';
    if (pic.date) {
      const dateObj =
        pic.date instanceof Timestamp ? pic.date.toDate() : new Date(pic.date as string);
      if (!isNaN(dateObj.getTime())) {
        dateValue = dateObj.toISOString().split('T')[0];
      }
    }
    setPicDate(dateValue);
    setPicCamera(pic.camera || '');
    setPicCategory(pic.category || '');
    setStatusError(null);
    setStatusSuccess(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePicture = async (id: string) => {
    setStatusError(null);
    setStatusSuccess(null);
    try {
      await deleteDoc(doc(db, 'pictures', id));
      setConfirmDeletePicId(null);
      setStatusSuccess('Picture removed.');
      fetchPictures();
    } catch (err) {
      console.error('Error deleting picture:', err);
      setStatusError('Failed to delete picture.');
    }
  };

  const cancelPictureEdit = () => {
    setEditingPicture(null);
    setPicTitle('');
    setPicImageUrl('');
    setPicCaption('');
    setPicLocation('');
    setPicDate('');
    setPicCamera('');
    setPicCategory('');
  };

  const handleSignOut = async () => {
    await fbAuth.signOut(auth);
    navigate('/admin/auth');
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-instrument-sans px-6 md:px-8 py-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8 pb-6 border-b border-zinc-200">
          <div>
            <Link to="/" className="text-sm text-zinc-500 hover:text-primary transition-colors">
              &larr; Back to portfolio
            </Link>
            <h1 className="text-3xl font-instrument-serif font-normal text-zinc-900 mt-1">
              Studio Admin
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-zinc-200/70">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('blogs');
                  setStatusError(null);
                  setStatusSuccess(null);
                }}
                className={`px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'blogs'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Blogs
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('pictures');
                  setStatusError(null);
                  setStatusSuccess(null);
                }}
                className={`px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'pictures'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Pictures
              </button>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="bg-zinc-900 hover:bg-red-600 text-white text-sm font-medium py-2 px-4 transition duration-200 whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          </div>
        </header>

        {statusError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm">
            {statusError}
          </div>
        )}
        {statusSuccess && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 text-primary text-sm">
            {statusSuccess}
          </div>
        )}

        {activeTab === 'blogs' ? (
          <>
            <div className="bg-white p-6 sm:p-8 border border-zinc-200 shadow-sm mb-8">
              <h2 className="text-2xl font-instrument-serif font-normal mb-5 text-zinc-800">
                {editingBlog ? 'Edit Blog Post' : 'Write New Blog Post'}
              </h2>
              <form onSubmit={handleBlogSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">Title</label>
                  <input
                    type="text"
                    placeholder="Post title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Category (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Technology, Personal, Cinema"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Cover Image URL <span className="text-zinc-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="https://... (leave blank for a text-only post)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Content (HTML)
                  </label>
                  <textarea
                    placeholder="<p>Start writing...</p>"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                    rows={10}
                    className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary font-mono text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="bg-primary hover:bg-blue-600 text-white text-sm font-medium py-2.5 px-6 transition duration-200"
                  >
                    {editingBlog ? 'Update Post' : 'Publish Post'}
                  </button>
                  {editingBlog && (
                    <button
                      type="button"
                      onClick={cancelBlogEdit}
                      className="bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-sm font-medium py-2.5 px-6 transition duration-200"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white p-6 sm:p-8 border border-zinc-200 shadow-sm">
              <h2 className="text-2xl font-instrument-serif font-normal mb-4 text-zinc-800">
                Manage Blog Posts
              </h2>
              {isLoadingBlogs ? (
                <p className="text-sm text-zinc-500">Loading blogs...</p>
              ) : blogs.length === 0 ? (
                <p className="text-sm text-zinc-500 italic">No blog posts published yet.</p>
              ) : (
                <ul className="divide-y divide-zinc-200">
                  {blogs.map((blog) => {
                    const formattedDate = (() => {
                      if (!blog.date) return 'Date not specified';
                      const dateObj =
                        blog.date instanceof Timestamp
                          ? blog.date.toDate()
                          : new Date(blog.date as string);
                      if (isNaN(dateObj.getTime())) return 'Invalid Date';
                      return dateObj.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      });
                    })();

                    return (
                      <li
                        key={blog.id}
                        className="py-4 flex justify-between items-center flex-wrap gap-4"
                      >
                        <div>
                          <h3 className="font-semibold text-base text-zinc-900">{blog.title}</h3>
                          <p className="text-xs text-zinc-500 mt-0.5 flex items-center gap-2">
                            <span>{formattedDate}</span>
                            {blog.category && (
                              <>
                                <span aria-hidden="true">&middot;</span>
                                <span className="text-primary">{blog.category}</span>
                              </>
                            )}
                            <span aria-hidden="true">&middot;</span>
                            <span>{blog.imageUrl ? 'With cover image' : 'Text only'}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditBlog(blog)}
                            className="border border-zinc-300 hover:border-zinc-900 text-zinc-800 font-medium py-1.5 px-3 text-xs transition duration-200"
                          >
                            Edit
                          </button>
                          {confirmDeleteBlogId === blog.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDeleteBlog(blog.id)}
                                className="bg-red-600 hover:bg-red-700 text-white font-medium py-1.5 px-3 text-xs transition duration-200"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteBlogId(null)}
                                className="text-zinc-500 hover:text-zinc-800 py-1.5 px-2 text-xs"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteBlogId(blog.id)}
                              className="border border-red-200 text-red-600 hover:bg-red-50 font-medium py-1.5 px-3 text-xs transition duration-200"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="bg-white p-6 sm:p-8 border border-zinc-200 shadow-sm mb-8">
              <h2 className="text-2xl font-instrument-serif font-normal mb-5 text-zinc-800">
                {editingPicture ? 'Edit Picture' : 'Add Clicked Picture'}
              </h2>
              <form onSubmit={handlePictureSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">Title</label>
                    <input
                      type="text"
                      placeholder="Frame title"
                      value={picTitle}
                      onChange={(e) => setPicTitle(e.target.value)}
                      required
                      className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Category (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Street, Landscape, Architecture, Still Life"
                      value={picCategory}
                      onChange={(e) => setPicCategory(e.target.value)}
                      className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">Image URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={picImageUrl}
                    onChange={(e) => setPicImageUrl(e.target.value)}
                    required
                    className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Location (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Kolkata"
                      value={picLocation}
                      onChange={(e) => setPicLocation(e.target.value)}
                      className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Date (optional)
                    </label>
                    <input
                      type="date"
                      value={picDate}
                      onChange={(e) => setPicDate(e.target.value)}
                      className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Camera / EXIF (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="35mm · f/2.0 · ISO 400"
                      value={picCamera}
                      onChange={(e) => setPicCamera(e.target.value)}
                      className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Caption / Note (optional)
                  </label>
                  <textarea
                    placeholder="Short story behind the frame..."
                    value={picCaption}
                    onChange={(e) => setPicCaption(e.target.value)}
                    rows={3}
                    className="w-full p-2.5 border border-zinc-300 focus:outline-none focus:border-primary text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="bg-primary hover:bg-blue-600 text-white text-sm font-medium py-2.5 px-6 transition duration-200"
                  >
                    {editingPicture ? 'Update Picture' : 'Add Picture'}
                  </button>
                  {editingPicture && (
                    <button
                      type="button"
                      onClick={cancelPictureEdit}
                      className="bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-sm font-medium py-2.5 px-6 transition duration-200"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white p-6 sm:p-8 border border-zinc-200 shadow-sm">
              <h2 className="text-2xl font-instrument-serif font-normal mb-4 text-zinc-800">
                Manage Uploaded Pictures
              </h2>
              {isLoadingPictures ? (
                <p className="text-sm text-zinc-500">Loading pictures...</p>
              ) : pictures.length === 0 ? (
                <p className="text-sm text-zinc-500 italic">
                  No custom pictures uploaded to Firestore yet. The curated portfolio frames are
                  displayed on the Pictures page automatically.
                </p>
              ) : (
                <ul className="divide-y divide-zinc-200">
                  {pictures.map((pic) => (
                    <li
                      key={pic.id}
                      className="py-4 flex justify-between items-center flex-wrap gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={pic.imageUrl}
                          alt={pic.title}
                          referrerPolicy="no-referrer"
                          className="w-16 h-12 object-cover bg-zinc-100 border border-zinc-200"
                        />
                        <div>
                          <h3 className="font-semibold text-base text-zinc-900">{pic.title}</h3>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {[pic.location, pic.category, pic.camera].filter(Boolean).join(' · ') ||
                              'Photography'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditPicture(pic)}
                          className="border border-zinc-300 hover:border-zinc-900 text-zinc-800 font-medium py-1.5 px-3 text-xs transition duration-200"
                        >
                          Edit
                        </button>
                        {confirmDeletePicId === pic.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDeletePicture(pic.id)}
                              className="bg-red-600 hover:bg-red-700 text-white font-medium py-1.5 px-3 text-xs transition duration-200"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePicId(null)}
                              className="text-zinc-500 hover:text-zinc-800 py-1.5 px-2 text-xs"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePicId(pic.id)}
                            className="border border-red-200 text-red-600 hover:bg-red-50 font-medium py-1.5 px-3 text-xs transition duration-200"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminBlogPage;
