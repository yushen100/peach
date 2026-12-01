/* Geist Modal 的两种正文：一句待确认的话（`confirmModal`）与要填的一份表单（`formModal`）。
   由共享源码直接引用，随 `peach-app.js` 发出；壳与 React 子树打开的是同一份，
   标题 id 的序号因此全页连续。 */
import { setActionBusy } from './controls';
import { noteHtml } from './markup';
import { playUiSound } from './sounds';
import { attachOverlayScrollbar } from './overlay-scrollbar';
import { t } from '../i18n';
import { attachHoldToConfirm } from './hold-to-confirm';

const nativeModalClose = '<button type="button" data-modal-close data-native-modal-close><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x"></use></svg></button>';

function wireNativeModalClose(dialog: HTMLDialogElement, dismiss: () => void): void {
  const close = dialog.querySelector<HTMLButtonElement>('[data-native-modal-close]');
  if (close) {
    close.setAttribute('aria-label', t('shell:shared.close'));
    close.onclick = dismiss;
  }
}

/* Geist Modal 的另一种正文：要填的一份表单，而不是一句待确认的话。

   壳、遮罩、焦点陷阱、Escape 和关掉后把焦点还给触发钮全部来自 confirmModal 用的那身
   `.geist-modal`，两者的差别只有正文和主按钮做什么。所以弹层的几何只有一处：标题
   20px/26px 的 h3、正文 20px 内边距、操作条粘在底两端对齐、主按钮在右下角。

   返回值里的 `dialog` 交给调用方接自己的行事件，`done` 在弹层关掉时兑现。 */
let formModalSeq=0;
export function formModal({title,description='',body='',confirmLabel,cancelLabel=t('shell:shared.cancel'),
                           onConfirm=null,confirmDisabled=false,backdropCloses=true,deferShow=false}:{
  title?: string; description?: string; body?: string; confirmLabel?: string; cancelLabel?: string;
  onConfirm?: (()=>unknown)|null; confirmDisabled?: boolean;
  /** 表单长、填了一半点空处就丢的，传 false：只有取消键和 Escape 关得掉；
   *  传函数则每次点空处问一次（没改动才关）。 */
  backdropCloses?: boolean|(()=>boolean);
  /** 正文由调用方事后渲染（React 挂进 `fields`）的传 true，渲染好再调返回的 `show()`：
   *  先弹出再渲染，那一下主线程卡住会把进场动效吃掉。 */
  deferShow?: boolean;
}={}):{dialog:HTMLDialogElement;confirmButton:any;done:Promise<{confirmed:boolean;result?:unknown}>;close:()=>void;show:()=>void}{
  const trigger=document.activeElement;
  const dialog=document.createElement('dialog');
  dialog.className='ui-geist-modal';
  const titleId=`geist-form-title-${++formModalSeq}`;
  dialog.setAttribute('aria-labelledby',titleId);
  dialog.innerHTML=`<form class="ui-geist-modal-form" novalidate>
      <header data-modal-header><h3 data-modal-title id="${titleId}"></h3>${nativeModalClose}</header>
      <div class="ui-geist-modal-scroll"><div class="ui-geist-modal-body" data-modal-body="footer" data-modal-content>${description?'<p></p>':''}
        <div class="ui-geist-modal-fields">${body}</div><div data-modal-error></div></div></div>
      <footer data-modal-footer="actions">
        <button type="button" class="geist-button" data-modal-cancel></button>
        <button type="submit" class="geist-button primary" data-modal-confirm></button>
      </footer></form>`;
  dialog.querySelector('h3')!.textContent=title as string;
  if(description)dialog.querySelector('.ui-geist-modal-body p')!.textContent=description;
  const cancel:any=dialog.querySelector('[data-modal-cancel]');
  const accept:any=dialog.querySelector('[data-modal-confirm]');
  const failure:any=dialog.querySelector('[data-modal-error]');
  cancel.textContent=cancelLabel;
  accept.textContent=confirmLabel;
  accept.disabled=!!confirmDisabled;
  document.body.append(dialog);
  let settled:{confirmed:boolean;result?:unknown}|null=null,busy=false;
  const done=new Promise<{confirmed:boolean;result?:unknown}>(resolve=>dialog.addEventListener('close',()=>{
    dialog.remove();
    if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus();
    resolve(settled||{confirmed:false});
  },{once:true}));
  cancel.onclick=()=>{if(!busy)dialog.close()};
  wireNativeModalClose(dialog,cancel.onclick);
  dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault()});
  // 遮罩上的点击落在 <dialog> 自己身上；这里没有不可逆的动作，允许点外面关掉。
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog||busy)return;
    if(typeof backdropCloses==='function'?backdropCloses():backdropCloses)dialog.close();
  });
  dialog.querySelector('form')!.onsubmit=async event=>{
    event.preventDefault();
    if(busy||accept.disabled)return;
    if(!onConfirm){settled={confirmed:true};dialog.close();return}
    failure.innerHTML='';busy=true;setActionBusy(accept);
    try{
      settled={confirmed:true,result:await onConfirm()};
      dialog.close();
    }catch(error:any){
      failure.innerHTML=noteHtml(error.message||t('shell:confirmModal.actionFailed'),{variant:'error'});
      setActionBusy(accept,false);
    }finally{busy=false}
  };
  let shown=false;
  const show=()=>{
    if(shown)return;shown=true;
    dialog.showModal();
    attachOverlayScrollbar(dialog.querySelector<HTMLElement>('.ui-geist-modal-body'));
    playUiSound('pop');
    (dialog.querySelector<HTMLElement>('.ui-geist-modal-fields input:not([type="checkbox"])')||accept).focus();
  };
  if(!deferShow)show();
  // 还没弹出就被收回（调用方提前卸载）的那一份不会触发 close，直接拆掉。
  return {dialog,confirmButton:accept,done,show,close:()=>{if(dialog.open)dialog.close();else if(!shown)dialog.remove()}};
}

/* Geist Modal：一次写操作落库前的确认。

   实测 https://vercel.com/geist/modal（2026-09-04）：卡片 540px 宽、12px 圆角、窄屏两侧
   各留 10px，正文 20px 内边距、14px/20px，标题是 20px/26px 的 600 字重 h3，底部操作条
   12px 内边距、粘在底、两端对齐，按钮 32px 高、6px 圆角、14px/500，遮罩纯黑不带模糊。
   标题写成陈述句而不是问句；主按钮是与标题同一个动词的「动词+名词」，取消键就写「取消」；
   成功后的 Toast 与主按钮共用那个动词。

   用原生 <dialog> 承载：焦点陷阱、Escape、背景 inert 和关掉后把焦点还给触发钮都由它给，
   自己搭一遍只会少掉其中一两样。onConfirm 失败时弹层不关，原因留在原位等重试。 */
let modalSeq=0;
export interface ConfirmChoice {
  key: string;
  label: string;
  description: string;
  danger?: boolean;
  holdToConfirm?: boolean;
  onConfirm: () => Promise<unknown>;
}
export function confirmModal(options:{
  title: string; body: string; confirmLabel: string; cancelLabel?: string; danger?: boolean;
  holdToConfirm?: boolean;
  items?: readonly string[];
  choices?: readonly ConfirmChoice[];
  onConfirm?: () => Promise<unknown>;
}):Promise<{confirmed:boolean;result?:unknown;choice?:string}>;
export function confirmModal({title,body,items=[],confirmLabel,cancelLabel=t('shell:shared.cancel'),onConfirm=null,danger=false,holdToConfirm=false,choices=[]}:{
  title?: string; body?: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean;
  items?: readonly string[];
  choices?: readonly ConfirmChoice[];
  holdToConfirm?: boolean;
  onConfirm?: (()=>unknown)|null;
}={}):Promise<{confirmed:boolean;result?:unknown;choice?:string}>{
  const trigger=document.activeElement;
  const dialog=document.createElement('dialog');
  dialog.className='ui-geist-modal';
  const titleId=`geist-modal-title-${++modalSeq}`;
  dialog.setAttribute('aria-labelledby',titleId);
  dialog.setAttribute('aria-describedby',`${titleId}-body`);
  // 不可撤销的确认读作 alertdialog：读屏进来先念标题和那句后果，而不是当成普通对话框（同 BoardUI Modal）。
  if(danger)dialog.setAttribute('role','alertdialog');
  dialog.innerHTML=`<header data-modal-header><h3 data-modal-title id="${titleId}"></h3>${danger || holdToConfirm || choices.length ? '' : nativeModalClose}</header>
    <div class="ui-geist-modal-scroll"><div class="ui-geist-modal-body" data-modal-body="footer" data-modal-content>
      <p id="${titleId}-body"></p><div data-modal-error></div></div></div>
    <footer data-modal-footer="${choices.length ? 'choices' : 'actions'}" data-copy-interact>
      <button type="button" class="geist-button" data-modal-cancel></button>
      <button type="button" class="geist-button primary" data-modal-confirm></button>
    </footer>`;
  dialog.querySelector('h3')!.textContent=title as string;
  dialog.querySelector('.ui-geist-modal-body p')!.textContent=body as string;
  let list: HTMLUListElement | null = null;
  if(items.length){
    const host=document.createElement('div');
    host.className='ui-geist-modal-list';
    list=document.createElement('ul');
    list.setAttribute('aria-label',t('shell:confirmModal.selectedItems'));
    list.tabIndex=0;
    for(const text of items){
      const item=document.createElement('li');
      item.textContent=text;
      list.append(item);
    }
    host.append(list);
    dialog.querySelector('[data-modal-error]')!.before(host);
  }
  const cancel:any=dialog.querySelector('[data-modal-cancel]');
  const accept:any=dialog.querySelector('[data-modal-confirm]');
  if(danger){accept.classList.remove('primary');accept.classList.add('danger')}
  const failure:any=dialog.querySelector('[data-modal-error]');
  cancel.textContent=cancelLabel;
  accept.textContent=holdToConfirm?t('shell:holdToConfirm.label',{action:confirmLabel}):confirmLabel;
  const buttons: { button: HTMLButtonElement; key?: string; run: (()=>unknown)|null; hold: boolean }[] = [];
  if(choices.length){
    dialog.dataset.modalChoices='';
    accept.remove();
    const options=document.createElement('div');options.className='ui-geist-modal-choices';
    for(const choice of choices){
      const row=document.createElement('div');row.className='ui-geist-modal-choice';
      const description=document.createElement('p');description.textContent=choice.description;
      const button=document.createElement('button');button.type='button';
      button.className=`geist-button ${choice.danger?'danger':'primary'}`;
      button.dataset.modalConfirm=choice.key;
      button.textContent=choice.holdToConfirm?t('shell:holdToConfirm.label',{action:choice.label}):choice.label;
      row.append(description,button);options.append(row);
      buttons.push({button,key:choice.key,run:choice.onConfirm,hold:!!choice.holdToConfirm});
    }
    failure.before(options);
  }else buttons.push({button:accept,run:onConfirm,hold:holdToConfirm});
  document.body.append(dialog);
  const detachHolds=buttons.filter(item=>item.hold).map(item=>attachHoldToConfirm(item.button));
  return new Promise(resolve=>{
    let settled:{confirmed:boolean;result?:unknown;choice?:string}|null=null;
    let busy=false;
    dialog.addEventListener('close',()=>{
      detachHolds.forEach(detach=>detach());
      dialog.remove();
      if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus();
      resolve(settled||{confirmed:false});
    },{once:true});
    cancel.onclick=()=>{if(!busy)dialog.close()};
    wireNativeModalClose(dialog,cancel.onclick);
    dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault()});
    // 遮罩点击落在 dialog 自己身上，关闭时同时解绑未完成的长按。
    dialog.addEventListener('click',event=>{if(event.target===dialog&&!busy)dialog.close()});
    for(const item of buttons)item.button.onclick=async()=>{
      if(busy)return;
      if(!item.run){settled={confirmed:true};dialog.close();return}
      failure.innerHTML='';
      busy=true;
      setActionBusy(item.button);
      for(const other of buttons)if(other!==item)other.button.setAttribute('aria-disabled','true');
      try{
        settled={confirmed:true,result:await item.run(),...(item.key?{choice:item.key}:{})};
        dialog.close();
      }catch(error:any){
        failure.innerHTML=noteHtml(error.message||t('shell:confirmModal.actionFailed'),{variant:'error'});
        setActionBusy(item.button,false);
        for(const other of buttons)if(other!==item)other.button.removeAttribute('aria-disabled');
      }finally{busy=false}
    };
    dialog.showModal();
    attachOverlayScrollbar(dialog.querySelector<HTMLElement>('.ui-geist-modal-body'));
    attachOverlayScrollbar(list);
    playUiSound('pop');
    (danger?cancel:buttons[0]!.button).focus();
  });
}
