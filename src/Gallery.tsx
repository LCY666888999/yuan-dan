import { useEffect, useState } from "react";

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

const totalPages = 20;

export function Gallery() {
  const [page, setPage] = useState(0);
  const item = programs[page - 1];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(event.key)) {
        event.preventDefault();
        setPage(value => Math.min(totalPages - 1, value + 1));
      }
      if (["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key)) {
        event.preventDefault();
        setPage(value => Math.max(0, value - 1));
      }
      if (event.key === "Home") setPage(0);
      if (event.key === "End") setPage(totalPages - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const previous = () => setPage(value => Math.max(0, value - 1));
  const next = () => setPage(value => Math.min(totalPages - 1, value + 1));

  return (
    <main className="gallery">
      <header className="gallery-header">
        <span>烟台工程职业技术学院 · 大学生艺术团</span>
        <span>2027 · NEW YEAR GALA</span>
      </header>

      <section className="stage" aria-live="polite">
        {page === 0 ? (
          <article className="cover-page">
            <p className="eyebrow">YANTAI ENGINEERING VOCATIONAL COLLEGE</p>
            <div className="cover-year">2027</div>
            <p className="cover-en">NEW YEAR GALA</p>
            <h1>元旦迎新晚会</h1>
            <p className="cover-subtitle">青春启新程 · 欢聚迎新年</p>
            <div className="cover-meta"><span>18 个精彩节目</span><i /> <span>20 个沉浸章节</span></div>
            <button className="primary-action" onClick={next}>开启数字画廊 <span>↘</span></button>
            <p className="scroll-hint">SCROLL TO EXPLORE　⌄</p>
          </article>
        ) : page === totalPages - 1 ? (
          <article className="finale-page">
            <p className="eyebrow">2027 · NEW YEAR CELEBRATION</p>
            <div className="finale-mark">✦</div>
            <p className="finale-org">大学生艺术团</p>
            <h1>今夜同心<br/><em>明日同行</em></h1>
            <p className="finale-copy">感谢每一位登上舞台的你，<br/>也感谢每一位在台下见证这一刻的你。</p>
            <div className="finale-list"><span>今晚的 18 个节目</span><p>{programs.map((program, index) => <span key={program.title}>{String(index + 1).padStart(2, "0")} {program.title}</span>)}</p></div>
            <p className="finale-school">烟台工程职业技术学院 · 2027 元旦迎新晚会</p>
            <p className="finale-wish">愿新的一年，热爱有回响，奔赴皆有光。</p>
            <button className="primary-action" onClick={() => setPage(0)}>回到开场 ↑</button>
          </article>
        ) : item ? (
          <article className="program-page">
            <div className="program-index">{String(page).padStart(2, "0")} <span>/ 18</span></div>
            <div className="program-copy">
              <p className="program-type">{item.type}</p>
              <h2>{item.title}</h2>
              <div className="unit-label">演 出 单 位</div>
              <p className="program-unit">{item.unit}</p>
              <p className="program-caption">2027 · NEW YEAR CELEBRATION</p>
            </div>
            <div className="art-placeholder" aria-label="节目几何主题视觉待生成">
              <span className="shape shape-one" /><span className="shape shape-two" /><span className="shape shape-three" />
              <span className="art-note">原创抽象几何主题视觉</span>
            </div>
          </article>
        ) : null}
      </section>

      <footer className="gallery-footer">
        <div className="progress-track"><span style={{ width: `${((page + 1) / totalPages) * 100}%` }} /></div>
        <div className="footer-row">
          <span className="page-count">{String(page + 1).padStart(2, "0")} / {totalPages}</span>
          <span className="page-remaining">{page === totalPages - 1 ? "已抵达终点" : `距离结尾还有 ${totalPages - page - 1} 页`}</span>
          <nav aria-label="画廊翻页">
            <button aria-label="上一页" disabled={page === 0} onClick={previous}>←</button>
            <button aria-label="下一页" disabled={page === totalPages - 1} onClick={next}>→</button>
          </nav>
        </div>
      </footer>
    </main>
  );
}
