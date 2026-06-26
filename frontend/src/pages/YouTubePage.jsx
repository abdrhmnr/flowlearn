import { useTranslation } from 'react-i18next'
export default function Page() {
  return (
    <div className="max-w-4xl mx-auto page-enter">
      <div className="card p-12 flex flex-col items-center justify-center text-center">
        <p className="text-4xl mb-4">🚧</p>
        <p className="text-sm text-[--text-2]">هذه الصفحة جاهزة للبناء — الـ Backend والـ API جاهزان</p>
        <p className="text-xs text-[--text-3] mt-2">استخدم api.js لبناء الواجهة</p>
      </div>
    </div>
  )
}
