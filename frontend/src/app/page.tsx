'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'

interface Post {
  id: number;
  title: string;
  content: string;
  author: {
    id: number;
    username: string;
  } | null;
  created_at: string;
  status: string;
}

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const { token, isAuthenticated } = useAuth()

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }
      
      if (token) {
        headers['Authorization'] = `Token ${token}`
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts/`, {
        headers,
      })

      if (response.ok) {
        const data = await response.json()
        setPosts(data.results || data)
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center">Loading posts...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Latest Posts</h1>
        {isAuthenticated && (
          <Link 
            href="/create-post"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Create Post
          </Link>
        )}
      </div>
      
      {!isAuthenticated && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-blue-700">
                <Link href="/login" className="font-medium underline">Login</Link> or{' '}
                <Link href="/register" className="font-medium underline">Register</Link> to create posts and comments!
              </p>
            </div>
          </div>
        </div>
      )}

      {posts.length === 0 ? (
        <p className="text-gray-600">No posts available.</p>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <div key={post.id} className="bg-white p-6 rounded-lg shadow-md border">
              <Link href={`/posts/${post.id}`}>
                <h2 className="text-xl font-semibold mb-2 hover:text-blue-600 cursor-pointer">
                  {post.title}
                </h2>
              </Link>
              <p className="text-gray-600 mb-4">
                {post.content.length > 150 ? post.content.substring(0, 150) + '...' : post.content}
              </p>
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  By {post.author?.username || 'Anonymous'} • {new Date(post.created_at).toLocaleDateString()}
                </div>
                <Link 
                  href={`/posts/${post.id}`}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Read more & Comments →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
