import mysql from '../../test query/web-shoppee/node_modules/mysql2/promise.js';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const db=process.env.TV2_TEST_DB;
if(!/^tv2_test_[a-z0-9_]+$/.test(db||''))throw Error('Set TV2_TEST_DB=tv2_test_<new_name>');
const c=await mysql.createConnection({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',charset:'utf8mb4',dateStrings:true});
const results=[];
async function file(name){
 let src=await fs.readFile(path.join(root,'test query',name),'utf8');
 src=src.replace(/CREATE DATABASE IF NOT EXISTS shop\b/g,`CREATE DATABASE IF NOT EXISTS \`${db}\``).replace(/USE shop\s*;/g,`USE \`${db}\`;`);
 let delimiter=';',buffer='';
 for(let line of src.split(/\r?\n/)){
  if(/^\s*DELIMITER\s+/i.test(line)){delimiter=line.trim().split(/\s+/)[1];continue;}
  if(/^\s*--/.test(line))continue;
  line=line.replace(/\s+--.*$/,''); buffer+=line+'\n';
  if(buffer.trimEnd().endsWith(delimiter)){await c.query(buffer.trimEnd().slice(0,-delimiter.length));buffer='';}
 }
 assert.equal(buffer.trim(),'');
}
async function rows(sql,args=[]){return (await c.execute(sql,args))[0];}
async function scalar(sql,args=[]){return Object.values((await rows(sql,args))[0])[0];}
async function tc(id,detail,fn){await fn();results.push({id,detail,result:'PASS'});console.log(`PASS ${id}: ${detail}`);}
async function error(sql,args=[],code='ER_SIGNAL_EXCEPTION'){await assert.rejects(c.execute(sql,args),e=>e.code===code);}
async function tx(fn){await c.beginTransaction();try{await fn();}finally{await c.rollback();}}
const fn=(shop,from='2026-10-01',to='2026-10-31')=>scalar('SELECT FN_TinhDoanhThuCuaShop(?,?,?)',[shop,from,to]);
try{
 await c.query(`CREATE DATABASE \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_ci`);
 await c.query(`USE \`${db}\``);
 await file('schema_full.sql'); await file('new_data_mau_v2.sql'); await file('query.sql'); await file('query.sql');
 await tc('TV2-01','Nạp schema, V2 và cài lại query.sql',async()=>assert.equal(await scalar('SELECT COUNT(*) FROM San_pham'),35));
 await tc('TV2-02','Ba bảng TV2 có ít nhất 5 dòng',async()=>{for(const t of ['Shipper','Don_hang','Giao_dich_thanh_toan'])assert.ok((await scalar(`SELECT COUNT(*) FROM ${t}`))>=5);});
 await tc('TV2-03','Không có cặp trạng thái vi phạm RB13',async()=>assert.equal(await scalar("SELECT COUNT(*) FROM Don_hang d JOIN Giao_dich_thanh_toan g USING(Ma_Don_hang) WHERE d.Trang_thai_don='Đang giao hàng' AND g.Trang_thai_giao_dich IN ('Thất bại','Đã hủy')"),0));
 await tc('TV2-04','Tổng tiền hàng và thanh toán V2 nhất quán',async()=>assert.equal(await scalar('SELECT COUNT(*) FROM Don_hang d WHERE d.Tong_tien_hang<>(SELECT COALESCE(SUM(So_luong_mua*Don_gia_luc_mua),0) FROM Chua_san_pham c WHERE c.Ma_Don_hang=d.Ma_Don_hang) OR d.Tong_thanh_toan<>d.Tong_tien_hang+d.Phi_van_chuyen-(SELECT COALESCE(SUM(So_tien_duoc_giam),0) FROM Ap_dung a WHERE a.Ma_Don_hang=d.Ma_Don_hang)'),0));
 await tc('TV2-05','Giao dịch V2 khớp tổng thanh toán',async()=>assert.equal(await scalar('SELECT COUNT(*) FROM Giao_dich_thanh_toan g JOIN Don_hang d USING(Ma_Don_hang) WHERE g.So_tien_giao_dich<>d.Tong_thanh_toan'),0));
 for(const state of ['Thất bại','Đã hủy'])await tc('TV2-06-'+state,'Chặn chuyển đơn có thanh toán '+state,()=>tx(async()=>{
  await c.execute("UPDATE Don_hang SET Trang_thai_don='Chờ xác nhận' WHERE Ma_Don_hang='DH0000001'");
  await c.execute("UPDATE Giao_dich_thanh_toan SET Trang_thai_giao_dich=? WHERE Ma_Don_hang='DH0000001'",[state]);
  await error("UPDATE Don_hang SET Trang_thai_don='Đang giao hàng' WHERE Ma_Don_hang='DH0000001'");
 }));
 await tc('TV2-07','Chuyển đơn thanh toán thành công được phép',()=>tx(()=>c.execute("UPDATE Don_hang SET Trang_thai_don='Đang giao hàng' WHERE Ma_Don_hang='DH0000001'")));
 await tc('TV2-08','Chặn sửa thanh toán sau khi đơn đang giao',()=>tx(async()=>{await c.execute("UPDATE Don_hang SET Trang_thai_don='Đang giao hàng' WHERE Ma_Don_hang='DH0000001'");await error("UPDATE Giao_dich_thanh_toan SET Trang_thai_giao_dich='Thất bại' WHERE Ma_Don_hang='DH0000001'");}));
 await tc('TV2-09','Chặn thêm giao dịch lỗi cho đơn đang giao',()=>tx(async()=>{await c.execute("UPDATE Don_hang SET Trang_thai_don='Đang giao hàng' WHERE Ma_Don_hang='DH0000001'");await c.execute("DELETE FROM Giao_dich_thanh_toan WHERE Ma_Don_hang='DH0000001'");await error("INSERT INTO Giao_dich_thanh_toan VALUES ('GDT2TEST1','COD',10000,'DH0000001','Đã hủy')");}));
 await tc('TV2-10','Chặn đổi mã đơn giao dịch lỗi sang đơn đang giao',()=>tx(async()=>{await c.execute("UPDATE Don_hang SET Trang_thai_don='Đang giao hàng' WHERE Ma_Don_hang='DH0000001'");await c.execute("DELETE FROM Giao_dich_thanh_toan WHERE Ma_Don_hang='DH0000001'");await c.execute("UPDATE Don_hang SET Trang_thai_don='Chờ xác nhận' WHERE Ma_Don_hang='DH0000002'");await c.execute("UPDATE Giao_dich_thanh_toan SET Trang_thai_giao_dich='Thất bại' WHERE Ma_Don_hang='DH0000002'");await error("UPDATE Giao_dich_thanh_toan SET Ma_Don_hang='DH0000001' WHERE Ma_Don_hang='DH0000002'");}));
 for(const [shop,value] of [['SH0000001','3600000.00'],['SH0000003','3630000.00'],['SH0000005','2970000.00']])await tc('FN-'+shop,'Doanh thu tháng 10: '+value,async()=>assert.equal(await fn(shop),value));
 await tc('FN-NGAY','Một ngày 18/10 = 1200000',async()=>assert.equal(await fn('SH0000001','2026-10-18','2026-10-18'),'1200000.00'));
 await tc('FN-RONG','Không phát sinh = 0',async()=>assert.equal(await fn('SH0000001','2026-10-10','2026-10-12'),'0.00'));
 await tc('FN-SUM','Đối chứng mọi shop bằng SUM',async()=>{for(const {ID_Cua_hang:s} of await rows('SELECT ID_Cua_hang FROM Cua_hang')){const v=await scalar("SELECT COALESCE(SUM(c.So_luong_mua*c.Don_gia_luc_mua),0) FROM Chua_san_pham c JOIN San_pham s USING(Ma_San_pham) JOIN Don_hang d USING(Ma_Don_hang) WHERE s.ID_Cua_hang=? AND d.Trang_thai_don IN ('Giao hàng thành công','Đã hoàn thành') AND d.Ngay_dat_don>='2026-10-01' AND d.Ngay_dat_don<'2026-11-01'",[s]);assert.equal(await fn(s),v);}});
 await tc('FN-LOI','Từ chối đầu vào không hợp lệ',async()=>{for(const args of [['','2026-10-01','2026-10-31'],[null,'2026-10-01','2026-10-31'],['SH9999999','2026-10-01','2026-10-31'],['SH0000001',null,'2026-10-31'],['SH0000001','2026-11-01','2026-10-01'],['SH0000001','2026-10-01','9999-12-31'],['SH0000001x','2026-10-01','2026-10-31']])await error('SELECT FN_TinhDoanhThuCuaShop(?,?,?)',args);});
 await tc('FN-TRIM','Mã có khoảng trắng được chuẩn hóa nhất quán',async()=>assert.equal(await fn(' SH0000001 '),'3600000.00'));
 await tc('FN-BIENTHE','Hai biến thể cùng sản phẩm không nhân doanh thu',()=>tx(async()=>{await c.execute("INSERT INTO Bien_the_san_pham SELECT Ma_San_pham,'BTTV20001','Đen','M',10 FROM San_pham WHERE Ma_San_pham='SP0000001'");await c.execute("INSERT INTO Chua_san_pham VALUES ('DH0000001','SP0000001','BTTV20001',2,10000)");assert.equal(await fn('SH0000001'),'3620000.00');}));
 await tc('FN-GIACU','Đổi giá hiện tại không đổi doanh thu lịch sử',()=>tx(async()=>{await c.execute("UPDATE San_pham SET Gia_ban_hien_tai=1 WHERE ID_Cua_hang='SH0000001'");assert.equal(await fn('SH0000001'),'3600000.00');}));
 await tc('WEB-SP','SP danh sách trả 15 sản phẩm shop 1',async()=>assert.equal((await rows("CALL sp_LayDanhSachSanPhamTheoShop('SH0000001')"))[0].length,15));
 await tc('WEB-TOP','SP top doanh thu trả 5 sản phẩm',async()=>assert.equal((await rows("CALL sp_ThongKeTopSanPhamTheoShop('SH0000001',0,5)"))[0].length,5));
 await tc('TV4','Hàm voucher DH0000004 vẫn trả 2',async()=>assert.equal(await scalar("SELECT FN_DemVoucherKhaDung('DH0000004')"),2));
 const data={database:db,version:await scalar('SELECT VERSION()'),checks:results.length,results,ships:await rows('SELECT * FROM Shipper'),orders:await rows('SELECT * FROM Don_hang'),payments:await rows('SELECT * FROM Giao_dich_thanh_toan'),revenues:await rows("SELECT ID_Cua_hang,FN_TinhDoanhThuCuaShop(ID_Cua_hang,'2026-10-01','2026-10-31') AS Doanh_thu FROM Cua_hang ORDER BY ID_Cua_hang")};
 await fs.writeFile(path.join(root,'tests/tv2/results.json'),JSON.stringify(data,null,2)+'\n'); console.log(`${results.length} checks passed`);
}finally{await c.end();}
