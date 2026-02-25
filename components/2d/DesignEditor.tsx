import React, { useEffect, useRef } from "react";
import {
  Stage,
  Layer,
  Image as KonvaImage,
  Transformer,
  Group,
  Rect,
} from "react-konva";
import useImage from "use-image";
import Konva from "konva";

export interface StickerData {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

interface DesignEditorProps {
  width: number;
  height: number;
  stickers: StickerData[];
  setStickers: (stickers: StickerData[]) => void;
  selectedId: string | null;
  selectSticker: (id: string | null) => void;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
  isVisible: boolean;
  bagColor: string;
  // [MỚI] Thêm hàm này để báo cho trang chủ biết khi nào ngừng kéo
  onEditEnd?: () => void;
}

// --- Component Sticker ---
const URLImage = ({
  data,
  onSelect,
  onChange,
  stageWidth,
  stageHeight,
  onEditEnd, // [MỚI] Nhận prop này
}: any) => {
  const [image, status] = useImage(data.src, "anonymous");
  const shapeRef = useRef<Konva.Image>(null);

  useEffect(() => {
    // Chỉ chạy khi ảnh vừa được thêm vào (Mount) HOẶC khi ảnh tải xong (Loaded)
    // Không chạy khi di chuyển (vì di chuyển không làm thay đổi status hay unmount component)
    if (onEditEnd) {
      // Timeout nhỏ để đảm bảo Konva đã vẽ xong
      const t = setTimeout(() => {
        onEditEnd();
      }, 200);
      return () => clearTimeout(t);
    }
  }, [status]);

  return (
    <KonvaImage
      image={image}
      ref={shapeRef}
      {...data}
      name={`sticker-${data.id}`}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      // Giới hạn vùng kéo (Giữ nguyên logic tốt của bạn)
      dragBoundFunc={(pos) => {
        const node = shapeRef.current;
        if (!node) return pos;

        const currentWidth = node.width() * node.scaleX();
        const currentHeight = node.height() * node.scaleY();

        let newX = pos.x;
        let newY = pos.y;

        if (newX < 0) newX = 0;
        if (newX > stageWidth - currentWidth) newX = stageWidth - currentWidth;
        if (newY < 0) newY = 0;
        if (newY > stageHeight - currentHeight)
          newY = stageHeight - currentHeight;

        return { x: newX, y: newY };
      }}
      // [QUAN TRỌNG] Khi kéo xong -> Cập nhật vị trí -> Báo ra ngoài để update 3D
      onDragEnd={(e) => {
        onChange({ ...data, x: e.target.x(), y: e.target.y() });
        if (onEditEnd) onEditEnd(); // <--- GỌI HÀM NÀY
      }}
      // [QUAN TRỌNG] Khi xoay/zoom xong -> Cập nhật -> Báo ra ngoài để update 3D
      onTransformEnd={(e) => {
        const node = shapeRef.current;
        if (!node) return;

        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);

        onChange({
          ...data,
          x: node.x(),
          y: node.y(),
          width: Math.max(5, node.width() * scaleX),
          height: Math.max(node.height() * scaleY),
          rotation: node.rotation(),
        });

        if (onEditEnd) onEditEnd(); // <--- GỌI HÀM NÀY
      }}
    />
  );
};

export const DesignEditor: React.FC<DesignEditorProps> = ({
  width,
  height,
  stickers,
  setStickers,
  selectedId,
  selectSticker,
  onCanvasReady,
  isVisible,
  bagColor,
  onEditEnd, // [MỚI] Destructure prop này
}) => {
  const stageRef = useRef<Konva.Stage>(null);
  const designLayerRef = useRef<Konva.Layer>(null);
  const trRef = useRef<Konva.Transformer>(null);

  // Gửi canvas ra ngoài khi layer sẵn sàng
  useEffect(() => {
    if (designLayerRef.current) {
      const canvas = designLayerRef.current.getCanvas()._canvas;
      onCanvasReady(canvas);
    }
  }, [onCanvasReady]);

  // Logic Transformer (Khung xanh bao quanh sticker)
  useEffect(() => {
    if (trRef.current && stageRef.current) {
      if (selectedId) {
        const selectedNode = stageRef.current.findOne(`.sticker-${selectedId}`);
        if (selectedNode) {
          trRef.current.nodes([selectedNode]);
          trRef.current.getLayer()?.batchDraw();
        }
      } else {
        trRef.current.nodes([]);
        trRef.current.getLayer()?.batchDraw();
      }
    }
  }, [selectedId, stickers]);

  const checkDeselect = (e: any) => {
    const clickedOnEmpty =
      e.target === e.target.getStage() || e.target.hasName("bg-rect");
    if (clickedOnEmpty) selectSticker(null);
  };

  return (
    <div style={{ display: isVisible ? "block" : "none" }}>
      <Stage
        width={width}
        height={height}
        listening={isVisible} // Tắt sự kiện nếu đang ẩn (Tối ưu hiệu năng)
        perfectDrawEnabled={false} // Tắt vẽ pixel perfect để nhanh hơn
        onMouseDown={checkDeselect}
        onTouchStart={checkDeselect}
        ref={stageRef}
      >
        <Layer ref={designLayerRef}>
          {/* Nền màu túi (Chỉ để nhìn, in ra sẽ ẩn hoặc hiện tùy logic của bạn) */}
          <Rect
            name="bg-rect"
            width={width}
            height={height}
            fill={bagColor}
            opacity={0.1} // Để mờ để dễ nhìn sticker
          />

          {/* Đường viền đứt đoạn báo giới hạn vùng in */}
          <Rect
            width={width}
            height={height}
            stroke="#999"
            strokeWidth={2}
            dash={[10, 10]}
            opacity={0.5}
            listening={false} // Không bắt sự kiện chuột vào viền này
          />

          <Group clipX={0} clipY={0} clipWidth={width} clipHeight={height}>
            {stickers.map((sticker, i) => (
              <URLImage
                key={sticker.id}
                data={sticker}
                stageWidth={width}
                stageHeight={height}
                // Truyền hàm callback xuống dưới
                onEditEnd={onEditEnd}
                onSelect={() => selectSticker(sticker.id)}
                onChange={(newAttrs: any) => {
                  const items = stickers.slice();
                  items[i] = newAttrs;
                  setStickers(items);
                }}
              />
            ))}
          </Group>
        </Layer>

        {/* Layer chứa khung Transformer (nằm trên cùng) */}
        <Layer>
          <Transformer
            ref={trRef}
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 20 || newBox.height < 20) return oldBox;

              // Giới hạn Transform không tràn ra ngoài stage
              if (
                newBox.x < 0 ||
                newBox.y < 0 ||
                newBox.x + newBox.width > width ||
                newBox.y + newBox.height > height
              ) {
                return oldBox;
              }
              return newBox;
            }}
            // Tắt chức năng update liên tục khi đang kéo để nhẹ máy (chỉ update khung hình chữ nhật)
            // Khi thả tay ra mới render lại ảnh
          />
        </Layer>
      </Stage>
    </div>
  );
};
