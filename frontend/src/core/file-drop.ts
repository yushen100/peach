interface FileDrag {
  dataTransfer: DataTransfer | null;
  preventDefault(): void;
}

/** 只处理系统文件拖放，页面内的排序与文字拖选仍由原控件处理。 */
export function fileDropHandlers(disabled: boolean, show: (over: boolean) => void, accept: (files: File[]) => void) {
  const hover = (event: FileDrag) => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
    show(!disabled);
  };
  return {
    onDragEnter: hover,
    onDragOver: hover,
    onDragLeave(event: { currentTarget: EventTarget | null; relatedTarget: EventTarget | null }) {
      if (event.currentTarget instanceof Node && event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
      show(false);
    },
    onDrop(event: FileDrag) {
      const data = event.dataTransfer;
      if (!data || (!data.files.length && !data.types.includes('Files'))) return;
      event.preventDefault();
      show(false);
      if (!disabled && data.files.length) accept(Array.from(data.files));
    },
  };
}
