import { ChevronLeft, ChevronRight } from 'lucide-react'

const pageSizes=[5,10,20,50]
export default function Pagination({page,pageCount,pageSize,onChange,onPageSizeChange}:{page:number;pageCount:number;pageSize:number;onChange:(page:number)=>void;onPageSizeChange:(size:number)=>void}){
 if(pageCount===0)return null
 return <nav className="pagination" aria-label="Pagination">
  <label className="page-size">Per page <select value={pageSize} onChange={event=>onPageSizeChange(Number(event.target.value))}>{pageSizes.map(size=><option key={size} value={size}>{size}</option>)}</select></label>
  <button type="button" onClick={()=>onChange(page-1)} disabled={page<=1}><ChevronLeft size={15}/>Previous</button>
  <span>{page} / {pageCount}</span>
  <button type="button" onClick={()=>onChange(page+1)} disabled={page>=pageCount}>Next<ChevronRight size={15}/></button>
 </nav>
}
