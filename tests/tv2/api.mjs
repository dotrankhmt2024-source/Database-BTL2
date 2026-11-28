import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base=process.env.TV2_BASE_URL||'http://127.0.0.1:13319';
const results=[];
async function request(url,method='GET',body){const r=await fetch(base+url,{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const text=await r.text();return {status:r.status,body:text?JSON.parse(text):null};}
async function tc(name,fn){await fn();results.push({name,result:'PASS'});console.log('PASS '+name);}
await tc('Health MySQL',async()=>assert.equal((await request('/api/health')).status,200));
await tc('Doanh thu tháng 10 khớp TV4',async()=>{const r=await request('/api/cua-hang/SH0000001/doanh-thu?tuNgay=2026-10-01&denNgay=2026-10-31');assert.equal(r.status,200);assert.equal(r.body.data.DoanhThu,3600000);});
await tc('Doanh thu một ngày',async()=>assert.equal((await request('/api/cua-hang/SH0000001/doanh-thu?tuNgay=2026-10-18&denNgay=2026-10-18')).body.data.DoanhThu,1200000));
await tc('Ngày đảo ngược HTTP 400',async()=>assert.equal((await request('/api/cua-hang/SH0000001/doanh-thu?tuNgay=2026-11-01&denNgay=2026-10-01')).status,400));
await tc('Shop không tồn tại HTTP 404',async()=>assert.equal((await request('/api/cua-hang/SH9999999/doanh-thu?tuNgay=2026-10-01&denNgay=2026-10-31')).status,404));
await tc('Danh sách shop có 15 sản phẩm',async()=>{const r=await request('/api/san-pham?shopId=SH0000001&pageSize=20');assert.equal(r.status,200);assert.equal(r.body.meta.total,15);});
await tc('Tìm theo mã sản phẩm',async()=>{const r=await request('/api/san-pham?shopId=SH0000001&tuKhoa=SP0000001');assert.equal(r.body.data.length,1);});
await tc('Top 5 theo doanh thu',async()=>{const r=await request('/api/thong-ke/top-san-pham?shopId=SH0000001&topN=5');assert.equal(r.status,200);assert.equal(r.body.data.length,5);});
if(process.env.TV2_ALLOW_CRUD==='1'){
 const p={Ma_San_pham:'SPTV20001',Ten_san_pham:'TV2 kiểm thử',Mo_ta_san_pham:'Dữ liệu kiểm thử tạm',Gia_ban_hien_tai:10000,Trang_thai_san_pham:'Đang bán',Ma_Danh_muc:'DM0000001',ID_Cua_hang:'SH0000001',Ma_bien_the:'BTTV20001',Mau_sac:'Đen',Kich_co:'M',So_luong_ton_kho:5};
 let created=false;
 try{
 await tc('Thêm sản phẩm kèm biến thể',async()=>{const r=await request('/api/san-pham','POST',p);assert.equal(r.status,201);created=true;});
 await tc('Sửa qua SP nhóm',async()=>assert.equal((await request('/api/san-pham/'+p.Ma_San_pham,'PATCH',{...p,Ten_san_pham:'TV2 đã sửa'})).status,200));
 await tc('Xóa qua SP nhóm',async()=>{assert.equal((await request('/api/san-pham/'+p.Ma_San_pham,'DELETE')).status,200);created=false;});
 }finally{if(created)await request('/api/san-pham/'+p.Ma_San_pham,'DELETE');}
}
await fs.writeFile(new URL('./api-results.json',import.meta.url),JSON.stringify({checks:results.length,results},null,2)+'\n');
