import{j as e}from"./jsx-runtime-CchIqwHx.js";import{c as l,a as o}from"./button-KG1jRsLW.js";import{P as b}from"./menu-D6yQA5_c.js";/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=l("Minus",[["path",{d:"M5 12h14",key:"1ays0h"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=l("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);function k({value:s,onChange:n,min:c=1,max:d=20,allowRemove:m=!1,label:u="Quantity",size:t="default"}){const h=s<=c,a=m&&s===1,r=o("flex items-center justify-center rounded-full text-espresso transition-colors hover:bg-caramel-light hover:text-caramel-dark disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",t==="sm"?"w-7 h-7":"w-9 h-9"),i=t==="sm"?"w-3.5 h-3.5":"w-4 h-4";return e.jsxs("div",{role:"group","aria-label":u,className:"inline-flex items-center rounded-full border border-input bg-white p-0.5",children:[e.jsx("button",{type:"button",className:r,onClick:()=>n(s-1),disabled:h&&!a,"aria-label":a?"Remove item":"Decrease quantity",children:a?e.jsx(p,{className:i}):e.jsx(x,{className:i})}),e.jsx("span",{className:o("text-center font-semibold tabular-nums",t==="sm"?"w-6 text-sm":"w-8"),"aria-live":"polite",children:s}),e.jsx("button",{type:"button",className:r,onClick:()=>n(s+1),disabled:s>=d,"aria-label":"Increase quantity",children:e.jsx(b,{className:i})})]})}export{k as Q};
