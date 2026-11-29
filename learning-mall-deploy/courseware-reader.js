'use strict';

const coursewareRoot = new URL('./', document.currentScript.src);
const MAX_COURSEWARE_SIZE = 80 * 1024 * 1024;
const coursewareXml = new DOMParser();
let loadCoursewareZip;

function coursewareKind(file) {
  const name = file.filename || file.name;
  if (/\.pptx$/i.test(name) || file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') return 'pptx';
  if (/\.ppt$/i.test(name) || file.type === 'application/vnd.ms-powerpoint') return 'ppt';
  return '';
}

function coursewareZip() {
  if (globalThis.fflate) return Promise.resolve(globalThis.fflate);
  loadCoursewareZip ||= new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = new URL('courseware-runtime/fflate-0.8.2.js', coursewareRoot);
    script.onload = () => resolve(globalThis.fflate);
    script.onerror = () => {
      script.remove();
      loadCoursewareZip = null;
      reject(Error('读取课件所需的组件无法加载，请重试。'));
    };
    document.head.append(script);
  });
  return loadCoursewareZip;
}

async function readCourseware(blob) {
  if (!blob || blob.size > MAX_COURSEWARE_SIZE) throw Error('请选择 80 MB 以内的 PPTX。大课件可按章节拆开再上传。');
  const zip = await coursewareZip();
  let extracted = 0;
  const files = zip.unzipSync(new Uint8Array(await blob.arrayBuffer()), {filter(entry) {
    if (!/^ppt\/(?:presentation\.xml|_rels\/presentation\.xml\.rels|slides\/slide\d+\.xml)$/.test(entry.name)) return false;
    extracted += entry.originalSize;
    if (entry.originalSize > 4 * 1024 * 1024 || extracted > 24 * 1024 * 1024) throw Error('课件的可读内容过大，请分成几份 PPTX。');
    return true;
  }});
  const readXML = filename => {
    if (!files[filename]) return null;
    const parsed = coursewareXml.parseFromString(zip.strFromU8(files[filename]), 'application/xml');
    return parsed.querySelector('parsererror') ? null : parsed;
  };
  const all = (xml, local) => Array.from(xml?.getElementsByTagNameNS('*', local) || []);
  const relations = new Map();
  for (const rel of all(readXML('ppt/_rels/presentation.xml.rels'), 'Relationship')) {
    const type = rel.getAttribute('Type') || '';
    const target = rel.getAttribute('Target') || '';
    if (type.endsWith('/slide') && /^(?:slides\/|\/ppt\/slides\/)slide\d+\.xml$/.test(target)) {
      relations.set(rel.getAttribute('Id'), target.startsWith('/') ? target.slice(1) : 'ppt/' + target);
    }
  }
  const ordered = all(readXML('ppt/presentation.xml'), 'sldId').map(slide => {
    const relationship = Array.from(slide.attributes).find(attr => attr.localName === 'id' && attr.namespaceURI);
    return relations.get(relationship?.value);
  });
  const paths = ordered.length ? ordered : Object.keys(files).filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a,b) => a.localeCompare(b,'en',{numeric:true}));
  if (!paths.length) throw Error('没有读到幻灯片。请检查文件是否能在 PowerPoint 里正常打开。');
  return paths.map((path,index) => {
    const slide = readXML(path);
    const paragraphs = all(slide,'p')
      .filter(node => node.namespaceURI?.endsWith('/drawingml/2006/main') ||
        node.namespaceURI?.endsWith('/drawingml/main'))
      .map(node => all(node,'t').map(run => run.textContent).join('').replace(/\s+/g,' ').trim()).filter(Boolean);
    const images = all(slide,'pic').length;
    const graphics = all(slide,'graphicFrame').length;
    return {number:index+1, paragraphs, hasVisuals:images+graphics+all(slide,'oMath').length > 0};
  });
}

function matchCourseware(slide, file) {
  const text = slide.paragraphs.join(' ');
  return coursewareLessons.filter(lesson => lesson.course === file.course && lesson.match.test(text));
}
