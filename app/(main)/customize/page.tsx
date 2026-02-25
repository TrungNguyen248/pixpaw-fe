"use client";
import React, { useState, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Center } from "@react-three/drei";
import { v4 as uuidv4 } from "uuid";
import {
  Palette,
  Layers,
  Upload,
  CheckCircle,
  X,
  Hand,
  Phone,
  Loader2,
} from "lucide-react"; // Import thêm icon Hand, Phone
import { Stats } from "@react-three/drei";
import { Bag } from "@/components/3d/Bag";
import { DesignEditor, StickerData } from "@/components/2d/DesignEditor";
import { uploadService } from "@/services/upload.service";
import { useToast } from "@/hooks/useToast";

// --- State Type ---
interface DesignData {
  front: StickerData[];
  back: StickerData[];
}

export default function CustomBagPage() {
  const toast = useToast();
  // 1. GLOBAL STATE
  const [textureVersion, setTextureVersion] = useState(0);
  const [bagColor, setBagColor] = useState("#f3f4f6");
  const [currentSide, setCurrentSide] = useState<"front" | "back">("front");
  const [uploadedImages, setUploadedImages] = useState<string[]>([
    "https://konvajs.org/assets/lion.png",
    "https://konvajs.org/assets/yoda.jpg",
  ]);
  const [designData, setDesignData] = useState<DesignData>({
    front: [],
    back: [],
  });

  const [frontCanvas, setFrontCanvas] = useState<HTMLCanvasElement | null>(
    null,
  );
  const [backCanvas, setBackCanvas] = useState<HTMLCanvasElement | null>(null);

  // UI STATE
  const [activeTab, setActiveTab] = useState<"upload" | "color" | "layers">(
    "upload",
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<{
    front: string;
    back: string;
  } | null>(null);

  const [uiScale, setUiScale] = useState(0.35);
  const [isMobile, setIsMobile] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  // [NEW] State cho SĐT và UX Mobile
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isEditingCanvas, setIsEditingCanvas] = useState(false); // Mobile: True = Thao tác canvas, False = Cuộn trang
  // REFS
  const controlsRef = useRef<any>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const [isPhoneError, setIsPhoneError] = useState(false);

  // CONSTANTS
  const TEX_WIDTH = 1000;
  const TEX_HEIGHT = 1000;

  // --- EFFECT: TÍNH TOÁN SCALE ---
  useEffect(() => {
    const loadGallery = async () => {
      try {
        setIsGalleryLoading(true);
        const res = await uploadService.getGallery();
        console.log(res);
        if (res.data) {
          // Map dữ liệu từ BE thành mảng string URL để hiển thị
          const urls = res.data.map((item: any) => item.url);

          // Merge với ảnh mặc định (Lion, Yoda) để không bị mất
          setUploadedImages((prev) => {
            // Dùng Set để lọc trùng lặp
            return Array.from(new Set([...urls, ...prev]));
          });
        }
      } catch (error) {
        console.error("Failed to load gallery", error);
      } finally {
        // Kết thúc load (thêm timeout nhỏ để hiệu ứng skeleton không bị nháy quá nhanh nếu mạng quá nhanh)
        setTimeout(() => setIsGalleryLoading(false), 500);
      }
    };

    loadGallery();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      if (mobile) {
        // [MOBILE LOGIC]
        const padding = 32;
        const newScale = (window.innerWidth - padding) / TEX_WIDTH;
        setUiScale(newScale);
      } else {
        setUiScale(0.35);
        setIsEditingCanvas(true); // Desktop luôn cho phép chỉnh sửa
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // --- ACTIONS ---
  const handleEditEnd = () => {
    setTextureVersion((prev) => prev + 1);
  };

  // const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   if (e.target.files && e.target.files[0]) {
  //     const url = URL.createObjectURL(e.target.files[0]);
  //     setUploadedImages((prev) => [...prev, url]);
  //   }
  // };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        setIsUploading(true);
        // Gọi service upload
        const { url, public_id } = await uploadService.uploadToCloudinary(
          e.target.files[0],
        );

        await uploadService.saveToBackend(url, public_id);

        //Lưu ảnh vào mảng thư viện
        setUploadedImages((prev) => [url, ...prev]);
      } catch (error) {
        console.log(error);
        alert("Lỗi upload ảnh, vui lòng thử lại.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const addStickerToCanvas = (imgUrl: string) => {
    const newSticker: StickerData = {
      id: uuidv4(),
      src: imgUrl,
      x: TEX_WIDTH / 2 - 100,
      y: TEX_HEIGHT / 2 - 100,
      width: 200,
      height: 200,
      rotation: 0,
    };
    setDesignData((prev) => ({
      ...prev,
      [currentSide]: [...prev[currentSide], newSticker],
    }));
    // Khi thêm sticker mới, tự động bật chế độ chỉnh sửa trên mobile để user thấy ngay
    if (isMobile) setIsEditingCanvas(true);
  };

  const handleSwitchSide = (side: "front" | "back") => {
    setCurrentSide(side);
    setSelectedId(null);
    if (controlsRef.current) {
      controlsRef.current.setAzimuthalAngle(side === "front" ? 0 : Math.PI);
    }
  };

  const handleExport = () => {
    if (!frontCanvas || !backCanvas) {
      alert("Hệ thống chưa sẵn sàng.");
      return;
    }
    try {
      const frontImg = frontCanvas.toDataURL("image/png");
      const backImg = backCanvas.toDataURL("image/png");
      setPreviewData({ front: frontImg, back: backImg });
      setShowPreview(true);
    } catch (error) {
      console.error(error);
      alert("Lỗi xuất ảnh.");
    }
  };

  const handleConfirmOrder = () => {
    setIsPhoneError(false);
    // [NEW] Validate số điện thoại
    if (!phoneNumber || phoneNumber.length < 10) {
      setIsPhoneError(true);
      if (phoneInputRef.current) {
        phoneInputRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center", // Căn ô input vào giữa màn hình
        });
        phoneInputRef.current.focus(); // Đặt con trỏ chuột vào ô input
      }
      toast.error("Vui lòng nhập số điện thoại hợp lệ để chúng tôi liên hệ.");
      return;
    }
    setPhoneNumber("");
    setShowPreview(false);
    toast.success(
      `Đã đặt hàng thành công!\nSĐT: ${phoneNumber}\nChúng tôi sẽ liên hệ sớm.`,
    );
    console.log("Order Data", { phoneNumber, designData });
  };

  return (
    <div className="flex flex-col md:flex-row w-full min-h-dvh md:h-dvh bg-gray-100 font-sans pt-16 md:pt-0 overflow-x-hidden md:overflow-hidden">
      {/* --- KHU VỰC 1: 3D PREVIEW --- */}
      <div className="w-full md:flex-1 h-[45vh] md:h-full relative bg-gray-200 order-1 shrink-0 z-0">
        <Canvas
          frameloop="demand"
          camera={{ position: [0, 0, isMobile ? 1.6 : 2], fov: 45 }}
          dpr={[1, 1.5]}
          gl={{
            antialias: false,
            preserveDrawingBuffer: true,
            powerPreference: "high-performance",
          }}
          shadows={false}
        >
          <Stats className="hidden md:block stats-panel" />
          <Environment preset="city" background={false} blur={0.5} />
          <Center>
            <Bag
              bagColor={bagColor}
              frontTexture={frontCanvas}
              backTexture={backCanvas}
              rotation={[0, -Math.PI / 2, 0]}
              textureVersion={textureVersion}
            />
          </Center>

          <OrbitControls
            ref={controlsRef}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 1.5}
            minDistance={isMobile ? 1.3 : 1.7}
            maxDistance={4}
            enablePan={false}
          />
        </Canvas>

        {/* Nút chuyển mặt */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2 bg-white/80 p-1 rounded-full shadow backdrop-blur z-10 scale-90">
          {["front", "back"].map((side) => (
            <button
              key={side}
              onClick={() => handleSwitchSide(side as any)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition ${
                currentSide === side
                  ? "bg-black text-white"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              {side === "front" ? "Mặt Trước" : "Mặt Sau"}
            </button>
          ))}
        </div>
      </div>

      {/* --- KHU VỰC 2: EDITOR SIDEBAR --- */}
      <div className="w-full md:w-[420px] h-auto md:h-full bg-white border-l border-stone-200 shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] flex flex-col order-2 z-10 md:mt-16 relative font-sans">
        {/* 1. Toolbar (Header) */}
        <div className="flex justify-between items-center px-6 h-14 border-b border-stone-100 bg-white shrink-0 sticky top-0 z-30">
          <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-stone-800">
            Customize
          </h2>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-[#111] text-white px-5 py-2 text-[10px] font-bold uppercase tracking-[0.1em] hover:bg-stone-800 transition-all active:scale-95"
          >
            <CheckCircle size={14} strokeWidth={2} />
            <span>Hoàn tất</span>
          </button>
        </div>

        {/* 2. Workspace (Vùng chỉnh sửa) */}
        <div className="bg-stone-50/50 py-2 flex flex-col justify-center items-center shrink-0 border-b border-stone-100 relative">
          {/* [NEW] Mobile Toggle Edit Mode */}
          {isMobile && (
            <div className="mb-2 flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-stone-100 text-xs font-medium text-stone-600">
              {isEditingCanvas ? (
                <>
                  <Hand size={14} className="text-blue-500 animate-pulse" />
                  <span>Đang chỉnh sửa (Khóa cuộn)</span>
                  <button
                    onClick={() => setIsEditingCanvas(false)}
                    className="ml-2 text-blue-600 font-bold underline"
                  >
                    Xong
                  </button>
                </>
              ) : (
                <>
                  <Hand size={14} />
                  <span>Chế độ xem</span>
                  <button
                    onClick={() => setIsEditingCanvas(true)}
                    className="ml-2 text-blue-600 font-bold underline"
                  >
                    Sửa
                  </button>
                </>
              )}
            </div>
          )}

          <div
            className="relative bg-white shadow-xl shadow-stone-200/50 border border-stone-100 transition-all duration-300"
            style={{
              width: TEX_WIDTH * uiScale,
              height: TEX_HEIGHT * uiScale,
              touchAction: isEditingCanvas ? "none" : "auto", // [KEY FIX] Khóa/Mở cuộn trang
            }}
          >
            {/* [NEW] Overlay chặn thao tác khi không edit */}
            {isMobile && !isEditingCanvas && (
              <div
                className="absolute inset-0 z-50 bg-black/5 flex items-center justify-center cursor-pointer"
                onClick={() => setIsEditingCanvas(true)}
              >
                <div className="bg-white/90 px-3 py-1.5 rounded-full shadow text-[10px] font-bold text-gray-500 flex items-center gap-1">
                  <Hand size={12} /> Chạm để sửa
                </div>
              </div>
            )}

            <div
              style={{
                transform: `scale(${uiScale})`,
                transformOrigin: "top left",
                width: TEX_WIDTH,
                height: TEX_HEIGHT,
              }}
            >
              <DesignEditor
                isVisible={currentSide === "front"}
                width={TEX_WIDTH}
                height={TEX_HEIGHT}
                stickers={designData.front}
                setStickers={(s) => setDesignData((p) => ({ ...p, front: s }))}
                selectedId={currentSide === "front" ? selectedId : null}
                selectSticker={setSelectedId}
                onCanvasReady={(canvas) => setFrontCanvas(canvas)}
                bagColor={bagColor}
                onEditEnd={handleEditEnd}
              />
              <DesignEditor
                isVisible={currentSide === "back"}
                width={TEX_WIDTH}
                height={TEX_HEIGHT}
                stickers={designData.back}
                setStickers={(s) => setDesignData((p) => ({ ...p, back: s }))}
                selectedId={currentSide === "back" ? selectedId : null}
                selectSticker={setSelectedId}
                onCanvasReady={(canvas) => setBackCanvas(canvas)}
                bagColor={bagColor}
                onEditEnd={handleEditEnd}
              />
            </div>
          </div>
        </div>

        {/* 3. Tabs Navigation */}
        <div className="flex border-b border-stone-100 shrink-0 h-12 bg-white sticky top-12 z-20">
          {[
            { id: "upload", label: "Thư viện" },
            { id: "color", label: "Màu sắc" },
            { id: "layers", label: "Thành phần" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center text-[10px] font-bold uppercase tracking-[0.15em] transition-all relative
                        ${
                          activeTab === tab.id
                            ? "text-black"
                            : "text-stone-400 hover:text-stone-600"
                        }
                    `}
            >
              {tab.label}
              {/* Line indicator chạy dưới chân tab */}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-black"></span>
              )}
            </button>
          ))}
        </div>

        {/* 4. Tab Content Panel */}
        <div className="h-auto bg-white p-6 pb-12 md:flex-1 md:overflow-y-auto custom-scrollbar">
          {/* --- UPLOAD TAB (LUXURY STYLE) --- */}
          {activeTab === "upload" && (
            <div className="flex flex-col gap-6">
              {/* Nút Upload cách điệu */}
              <label
                className={`group flex flex-col items-center justify-center w-full h-24 border border-dashed border-stone-300 hover:border-black hover:bg-stone-50 transition-all cursor-pointer relative overflow-hidden ${isUploading ? "pointer-events-none opacity-80" : ""}`}
              >
                {/* Background loading animation */}
                {isUploading && (
                  <div className="absolute inset-0 bg-stone-100/50 animate-pulse z-0" />
                )}

                <div className="flex flex-col items-center gap-2 text-stone-500 group-hover:text-black z-10 transition-colors">
                  {isUploading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <Upload size={20} strokeWidth={1.5} />
                  )}
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    {isUploading ? "Uploading..." : "Upload Image"}
                  </span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>

              {/* Thư viện ảnh */}
              <div>
                <div className="flex justify-between items-end mb-4">
                  <p className="text-[10px] font-bold text-black uppercase tracking-widest">
                    Library
                  </p>
                  <span className="text-[10px] text-black font-medium">
                    {uploadedImages.length} items
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-3 my-8">
                  {/* LOGIC LOADING SKELETON */}
                  {isGalleryLoading
                    ? // Hiển thị 6 khung xương giả lập
                      Array.from({ length: 3 }).map((_, i) => (
                        <div
                          key={i}
                          className="aspect-square bg-stone-100 animate-pulse"
                        />
                      ))
                    : // Hiển thị ảnh thật
                      uploadedImages.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => addStickerToCanvas(img)}
                          className="group relative aspect-square bg-stone-50 border border-stone-100 hover:border-black hover:cursor-pointer transition-all overflow-hidden"
                        >
                          <img
                            src={img}
                            className="w-full h-full object-contain transition-transform duration-500"
                            alt="Asset"
                          />
                          {/* Nút cộng hiện lên khi hover */}
                          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-sm">
                              <span className="text-black font-medium text-lg leading-none mb-0.5">
                                +
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                </div>
              </div>
            </div>
          )}

          {/* --- COLOR TAB (LUXURY STYLE) --- */}
          {activeTab === "color" && (
            <div>
              <p className="text-[10px] font-bold text-stone-400 mb-4 uppercase tracking-[0.1em]">
                Base Material
              </p>
              <div className="grid grid-cols-5 gap-3">
                {[
                  "#f3f4f6",
                  "#1f2937",
                  "#fee2e2",
                  "#dbeafe",
                  "#d1fae5",
                  "#fce7f3",
                  "#fef3c7",
                  "#78350f",
                  "#0f172a",
                ].map((color) => (
                  <button
                    key={color}
                    onClick={() => setBagColor(color)}
                    className={`aspect-square rounded-full shadow-sm border border-stone-200 transition-transform hover:scale-110 focus:outline-none 
                        ${bagColor === color ? "ring-2 ring-offset-2 ring-stone-900 scale-110" : "scale-100"}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* --- LAYERS TAB (LUXURY STYLE) --- */}
          {activeTab === "layers" && (
            <div className="space-y-3">
              <p className="text-[10px] font-bold text-stone-400 mb-2 uppercase tracking-[0.1em]">
                {currentSide === "front" ? "Front Side" : "Back Side"} Layers
              </p>

              {designData[currentSide].length === 0 ? (
                <div className="text-center py-12 border border-dashed border-stone-200 bg-stone-50">
                  <span className="text-stone-300 text-xs font-light">
                    No layers yet
                  </span>
                </div>
              ) : (
                designData[currentSide].map((sticker, i) => (
                  <div
                    key={sticker.id}
                    onClick={() => setSelectedId(sticker.id)}
                    className={`group flex items-center gap-4 p-2 border transition-all cursor-pointer
                        ${
                          selectedId === sticker.id
                            ? "border-black bg-stone-50"
                            : "border-stone-100 bg-white hover:border-stone-300"
                        }
                    `}
                  >
                    <div className="w-10 h-10 bg-white border border-stone-100 flex items-center justify-center">
                      <img
                        src={sticker.src}
                        className="max-w-full max-h-full object-contain"
                        alt={`Layer ${i + 1}`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-700">
                        Layer 0{i + 1}
                      </p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDesignData((p) => ({
                          ...p,
                          [currentSide]: p[currentSide].filter(
                            (s) => s.id !== sticker.id,
                          ),
                        }));
                        handleEditEnd();
                        if (selectedId === sticker.id) setSelectedId(null);
                      }}
                      className="text-black hover:text-white transition-colors p-2 bg-gray-200 hover:bg-red-500 hover:cursor-pointer rounded-full"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODAL PREVIEW */}
      {showPreview && previewData && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 md:p-4">
          <div className="bg-white w-full h-full md:h-auto md:max-h-[90vh] md:max-w-4xl md:rounded-xl overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="py-4 px-6 border-b border-stone-100 flex justify-between items-center bg-white shrink-0">
              <h3 className="font-bold text-sm uppercase tracking-widest text-stone-800">
                Xác nhận đặt hàng
              </h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 rounded-full hover:bg-stone-100 transition-colors"
              >
                <X size={20} className="text-stone-500" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto bg-stone-50 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8">
                <div className="text-center group">
                  <p className="text-[10px] font-bold text-stone-400 mb-2 uppercase tracking-widest">
                    MẶT TRƯỚC
                  </p>
                  <div className="bg-white p-2 rounded shadow-sm border border-stone-100">
                    <img
                      src={previewData.front}
                      className="w-full rounded border bg-white shadow-sm"
                      alt="Preview Front"
                    />
                  </div>
                </div>
                <div className="text-center group">
                  <p className="text-[10px] font-bold text-stone-400 mb-2 uppercase tracking-widest">
                    Mặt Sau
                  </p>
                  <div className="bg-white p-2 rounded shadow-sm border border-stone-100">
                    <img
                      src={previewData.back}
                      className="w-full h-auto object-contain rounded"
                      alt="Preview Back"
                    />
                  </div>
                </div>
              </div>

              {/* [NEW] Input Số Điện Thoại */}
              <div className="bg-white p-4 rounded-lg border shadow-sm">
                <label className="block text-xs font-bold text-stone-700 mb-3 flex items-center gap-2 uppercase tracking-wide">
                  <Phone
                    size={16}
                    className={isPhoneError ? "text-red-500" : "text-black"}
                  />
                  Thông tin liên hệ <span className="text-red-500">*</span>
                </label>
                <input
                  ref={phoneInputRef} // [GẮN REF VÀO ĐÂY]
                  type="tel"
                  placeholder="Nhập số điện thoại của bạn..."
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (e.target.value) setIsPhoneError(false); // Xóa lỗi khi bắt đầu nhập
                  }}
                  className={`w-full px-4 py-3 border rounded text-sm focus:outline-none focus:ring-2 transition placeholder:text-stone-300
                    ${
                      isPhoneError
                        ? "border-red-300 focus:border-red-500 focus:ring-red-200 bg-red-50 text-red-900"
                        : "border-stone-200 focus:border-black focus:ring-stone-100 text-stone-800"
                    }
                  `}
                />
                <p className="text-[10px] text-stone-400 mt-2 italic">
                  * Nhân viên cửa hàng sẽ xác nhận đơn hàng qua Zalo số điện
                  thoại này sớm nhất.
                </p>
              </div>
            </div>

            <div className="p-4 border-t border-stone-100 bg-white flex justify-end gap-3 shrink-0 pb-safe">
              <button
                onClick={() => setShowPreview(false)}
                className="px-6 py-3 text-stone-500 font-bold uppercase tracking-wider hover:bg-stone-50 rounded text-xs transition-colors"
              >
                Chỉnh sửa lại
              </button>
              <button
                onClick={handleConfirmOrder}
                className="px-8 py-3 bg-[#111] text-white font-bold uppercase tracking-wider rounded shadow-lg hover:bg-black active:scale-95 transition-all text-xs flex items-center gap-2"
              >
                <CheckCircle size={16} />
                Xác nhận đặt hàng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
