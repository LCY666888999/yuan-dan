import { useState } from "react";

const programs = [
  { unit: "鹰之扬腰鼓 社薪火合唱社", title: "《满堂红》", type: "舞蹈" },
  { unit: "广播站", title: "《如愿》", type: "朗诵" },
  { unit: "国旗护卫队", title: "《当那一天来临》", type: "合唱" },
  { unit: "院青年志愿者协会", title: "《报菜名》", type: "相声" },
  { unit: "大学生艺术团", title: "《我乘着风飞过来》", type: "歌曲" },
  { unit: "大学生艺术团", title: "《Crazy 》", type: "舞蹈" },
  { unit: "大学生艺术团", title: "《我们的爱》", type: "歌曲" },
  { unit: "院社团管理部", title: "《华韵和鸣》", type: "舞蹈" },
  { unit: "大学生艺术团", title: "《歌曲串烧》", type: "歌曲" },
  { unit: "院学生会", title: "《若是月亮还没来》", type: "歌曲" },
  { unit: "大学生艺术团", title: "《赴新·国潮序》", type: "模特走秀" },
  { unit: "大学生艺术团", title: "《花腰傣》", type: "舞蹈" },
  { unit: "大学生艺术团", title: "《Vortex 涡旋》", type: "舞蹈" },
  { unit: "大学生艺术团", title: "《谁》", type: "歌曲" },
  { unit: "大学生艺术团", title: "《大石碎胸口》", type: "乐队" },
  { unit: "大学生艺术团", title: "《兰亭序》", type: "乐队" },
  { unit: "大学生艺术团", title: "《你要跳舞吗》", type: "乐队" },
  { unit: "大学生艺术团", title: "《相亲相爱》", type: "歌伴舞" }
];

export function Gallery() {
  const [page, setPage] = useState(0);
  const total = 20;
  const item = programs[page - 1];
  return <main className="gallery">
    <header><span>YANTAI ENGINEERING VOCATIONAL COLLEGE</span><span>2027 · NEW YEAR GALA</span></header>
    <section className="stage">
      {page === 0 ? <div className="intro"><p className="eyebrow">2027 · 新岁启程</p><h1>元旦晚会<br/><em>数字画廊</em></h1><p>以光影珍藏此刻，以热爱奔赴新年</p><button onClick={() => setPage(1)}>进入画廊 →</button></div>
      : page === 19 ? <div className="intro"><p className="eyebrow">THE END · THE BEGINNING</p><h1>此刻珍藏<br/><em>未来可期</em></h1><p>感谢相遇，下一程继续闪耀。</p><button onClick={() => setPage(0)}>回到序章 ↺</button></div>
      : <article className="program"><div className="number">PROGRAM {String(page).padStart(2,"0")} / 18</div><div className="art"><strong>几何拼贴艺术</strong><small>原项目作品素材待迁入</small></div><div className="details"><span>{item.type}</span><h2>{item.title}</h2><p>{item.unit}</p></div></article>}
    </section>
    <footer><div className="track"><span style={{width:`${(page+1)/total*100}%`}}/></div><div className="foot"><span>{String(page+1).padStart(2,"0")} / {total}</span><span>{page===19?"已抵达终点":`剩余 ${total-page-1} 页`}</span><nav><button disabled={page===0} onClick={() => setPage(p=>Math.max(0,p-1))}>←</button><button disabled={page===19} onClick={() => setPage(p=>Math.min(19,p+1))}>→</button></nav></div></footer>
  </main>;
}
