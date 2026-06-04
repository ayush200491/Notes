import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeftIcon, PenSquareIcon, Trash2Icon } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../lib/axios'
import { formatDate } from '../lib/utils'

const NoteDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState("")
  const [editContent, setEditContent] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await api.get(`/notes/${id}`)
        setNote(res.data)
        setEditTitle(res.data.title)
        setEditContent(res.data.content)
      } catch (error) {
        console.error("Error fetching note:", error)
        if (error.response?.status === 404) {
          toast.error("Note not found")
        } else if (error.response?.status === 429) {
          toast.error("Too many requests. Please try again later.")
        } else {
          toast.error("Failed to load note")
        }
        setTimeout(() => navigate("/"), 2000)
      } finally {
        setLoading(false)
      }
    }

    fetchNote()
  }, [id, navigate])

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return
    }

    try {
      await api.delete(`/notes/${id}`)
      toast.success("Note deleted successfully")
      navigate("/")
    } catch (error) {
      console.error("Error deleting note:", error)
      if (error.response?.status === 429) {
        toast.error("Too many requests. Please try again later.")
      } else {
        toast.error("Failed to delete note")
      }
    }
  }

  const handleSave = async () => {
    if (!editTitle.trim()) {
      toast.error("Title cannot be empty")
      return
    }
    if (!editContent.trim()) {
      toast.error("Content cannot be empty")
      return
    }

    setIsSaving(true)
    try {
      await api.put(`/notes/${id}`, {
        title: editTitle,
        content: editContent
      })
      setNote({
        ...note,
        title: editTitle,
        content: editContent
      })
      setIsEditing(false)
      toast.success("Note updated successfully")
    } catch (error) {
      console.error("Error updating note:", error)
      if (error.response?.status === 429) {
        toast.error("Too many requests. Please try again later.")
      } else {
        toast.error("Failed to update note")
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditTitle(note.title)
    setEditContent(note.content)
    setIsEditing(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading loading-spinner loading-lg text-primary"></div>
          <p className="mt-4 text-base-content/70">Loading note...</p>
        </div>
      </div>
    )
  }

  if (!note) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-base-content/70 mb-4">Note not found</p>
          <Link to="/" className="btn btn-primary">
            Back to Notes
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Link to="/" className="btn btn-ghost mb-6">
            <ArrowLeftIcon className="size-5" />
            Back to Notes
          </Link>

          <div className="card bg-base-100">
            <div className="card-body">
              {isEditing ? (
                <>
                  <h2 className="card-title text-2xl mb-4">Edit Note</h2>
                  <div className="form-control mb-4">
                    <label className="label">
                      <span className="label-text">Title</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Note title"
                      className="input input-bordered"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                  </div>

                  <div className="form-control mb-4">
                    <label className="label">
                      <span className="label-text">Content</span>
                    </label>
                    <textarea
                      placeholder="Write your note here..."
                      className="textarea textarea-bordered h-48 resize-none"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                    />
                  </div>

                  <div className="card-actions justify-end gap-2">
                    <button
                      className="btn btn-ghost"
                      onClick={handleCancel}
                      disabled={isSaving}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={handleSave}
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <h2 className="card-title text-3xl">{note.title}</h2>
                    <div className="flex items-center gap-2">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setIsEditing(true)}
                      >
                        <PenSquareIcon className="size-5" />
                      </button>
                      <button
                        className="btn btn-ghost btn-sm text-error"
                        onClick={handleDelete}
                      >
                        <Trash2Icon className="size-5" />
                      </button>
                    </div>
                  </div>

                  <div className="divider my-2"></div>

                  <p className="text-sm text-base-content/60 mb-6">
                    Created: {formatDate(new Date(note.createdAt))}
                  </p>

                  <div className="prose prose-invert max-w-none">
                    <p className="whitespace-pre-wrap text-base-content">
                      {note.content}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NoteDetailPage
