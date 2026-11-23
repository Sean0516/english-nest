import { ChevronLeft, ChevronRight } from 'lucide-react'

const pageSizes=[5,10,20,50]
export default function Pagination({page,pageCount,pageSize,onChange,onPageSizeChange}:{page:number;pageCount:number;pageSize:number;onChange:(page:number)=>void;onPageSizeChange:(size:number)=>void}){
 if(pageCount===0)return null
 return <nav className="pagination" aria-label="分页">
  <label className="page-size">每页<select value={pageSize} onChange={event=>onPageSizeChange(Number(event.target.value))}>{pageSizes.map(size=><option key={size} value={size}>{size}</option>)}</select>条</label>
  <button type="button" onClick={()=>onChange(page-1)} disabled={page<=1}><ChevronLeft size={15}/>上一页</button>
  <span>第 {page} / {pageCount} 页</span>
  <button type="button" onClick={()=>onChange(page+1)} disabled={page>=pageCount}>下一页<ChevronRight size={15}/></button>
 </nav>
}
