import Link from 'next/link'

async function getTasks() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/tasks`, {
    cache: 'no-store',
  })

  if (!res.ok) {
    return []
  }

  return res.json()
}

const statusLabels: Record<string, string> = {
  PENDING: '未着手',
  IN_PROGRESS: '進行中',
  COMPLETED: '完了',
  CANCELLED: 'キャンセル',
}

const priorityLabels: Record<string, string> = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高',
  URGENT: '緊急',
}

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-800',
  MEDIUM: 'bg-blue-100 text-blue-800',
  HIGH: 'bg-orange-100 text-orange-800',
  URGENT: 'bg-red-100 text-red-800',
}

export default async function TasksPage() {
  const tasks = await getTasks()

  const pendingTasks = tasks.filter(
    (t: any) => t.status === 'PENDING' || t.status === 'IN_PROGRESS'
  )
  const completedTasks = tasks.filter((t: any) => t.status === 'COMPLETED')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">タスク管理</h1>
        <p className="mt-2 text-gray-600">
          契約関連のタスクを一元管理
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm font-medium text-gray-500">全タスク</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">
            {tasks.length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm font-medium text-gray-500">未完了</div>
          <div className="mt-2 text-3xl font-bold text-blue-600">
            {pendingTasks.length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm font-medium text-gray-500">完了</div>
          <div className="mt-2 text-3xl font-bold text-green-600">
            {completedTasks.length}
          </div>
        </div>
      </div>

      {/* Pending Tasks */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">未完了タスク</h2>
        {pendingTasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center text-gray-500">
            未完了のタスクはありません
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y">
            {pendingTasks.map((task: any) => (
              <div key={task.id} className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {task.title}
                    </h3>
                    {task.contract && (
                      <Link
                        href={`/contracts/${task.contract.id}`}
                        className="text-sm text-blue-600 hover:text-blue-800 mt-1 inline-block"
                      >
                        📄 {task.contract.title}
                      </Link>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        priorityColors[task.priority]
                      }`}
                    >
                      {priorityLabels[task.priority]}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {statusLabels[task.status]}
                    </span>
                  </div>
                </div>
                {task.description && (
                  <p className="text-sm text-gray-600 mb-3">
                    {task.description}
                  </p>
                )}
                {task.dueDate && (
                  <div className="text-sm text-gray-500">
                    期限: {new Date(task.dueDate).toLocaleDateString('ja-JP')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">完了タスク</h2>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y">
            {completedTasks.map((task: any) => (
              <div key={task.id} className="p-6 opacity-60">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {task.title}
                    </h3>
                    {task.contract && (
                      <Link
                        href={`/contracts/${task.contract.id}`}
                        className="text-sm text-blue-600 hover:text-blue-800 mt-1 inline-block"
                      >
                        📄 {task.contract.title}
                      </Link>
                    )}
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    完了
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
