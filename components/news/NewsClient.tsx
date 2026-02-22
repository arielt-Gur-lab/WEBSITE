"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Calendar } from "lucide-react"
import { ExportButton, ImportButton } from "@/components/admin/ExportImportButtons"
import { exportNews, importNews } from "@/lib/actions/export-import"
import NewsDialog from "@/components/news/NewsDialog"
import DeleteNewsDialog from "@/components/news/DeleteNewsDialog"

interface NewsItem {
  id: string
  title: string
  summary: string | null
  content: string | null
  published_at: string
  image_url: string | null
  created_at: string
  updated_at: string
  linked_project_id?: string | null
}

interface Project {
  id: string
  title: string
}

interface NewsClientProps {
  initialNewsItems: NewsItem[]
  projects: Project[]
}

export default function NewsClient({ initialNewsItems, projects }: NewsClientProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [editNewsItem, setEditNewsItem] = useState<NewsItem | null>(null)
  const [deleteNewsItem, setDeleteNewsItem] = useState<NewsItem | null>(null)

  // Check if news item is new (within last 7 days)
  const isNew = (publishedAt: string) => {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    return new Date(publishedAt) > sevenDaysAgo
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">News & Events</h1>
            <p className="text-muted-foreground">
              Manage lab news, announcements, and events
            </p>
          </div>
          <div className="flex gap-2">
            <ExportButton
              onExport={exportNews}
              label="Export"
              filename={`news-${new Date().toISOString().slice(0, 10)}.json`}
            />
            <ImportButton
              onImport={importNews}
              label="Import"
              confirmMessage="This will replace all news items. Continue?"
            />
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New News Item
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All News Items ({initialNewsItems.length})</CardTitle>
            <CardDescription>
              News items are displayed on the public news page and home page
            </CardDescription>
          </CardHeader>
          <CardContent>
            {initialNewsItems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No news items yet.</p>
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First News Item
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {initialNewsItems.map((newsItem) => (
                  <div
                    key={newsItem.id}
                    className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{newsItem.title}</h3>
                          {isNew(newsItem.published_at) && (
                            <Badge variant="secondary" className="text-xs">
                              New
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDate(newsItem.published_at)}</span>
                        </div>
                        {newsItem.summary && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {newsItem.summary}
                          </p>
                        )}
                        {newsItem.content && !newsItem.summary && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {newsItem.content}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditNewsItem(newsItem)}
                        >
                          <Pencil className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteNewsItem(newsItem)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Dialog */}
      <NewsDialog
        projects={projects}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {/* Edit Dialog */}
      <NewsDialog
        newsItem={editNewsItem}
        projects={projects}
        open={!!editNewsItem}
        onOpenChange={(open) => !open && setEditNewsItem(null)}
      />

      {/* Delete Dialog */}
      {deleteNewsItem && (
        <DeleteNewsDialog
          newsItemId={deleteNewsItem.id}
          newsItemTitle={deleteNewsItem.title}
          open={!!deleteNewsItem}
          onOpenChange={(open) => !open && setDeleteNewsItem(null)}
        />
      )}
    </>
  )
}
