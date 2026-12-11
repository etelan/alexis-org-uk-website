import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useLoader } from "@react-three/fiber";
import { cassetteRatios } from "./data/cassette-ratios";

// This creates our cassette texture from the image, with adjustable settings
function createCassetteTexture(image: HTMLImageElement, offset: number = 0, faceRatio: number[], heightMult: number=1, flip: boolean = false, base: string='#cccccc') {  
  const canvasWidth = faceRatio[0] * 700;
  const canvasHeight = faceRatio[1] * 700 / heightMult;

  offset = offset == 0 ? 0 : (image.height / (cassetteRatios.PERIMETER / offset)) * -1
  const imageScaleUpRatio = canvasWidth / image.width;
  image.width = image.width * imageScaleUpRatio
  image.height = image.height * imageScaleUpRatio

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  ctx.save();
  if (flip) {
    ctx.translate(canvasWidth, canvasHeight); // origin → bottom edge
    ctx.scale(-1, -1);
  }
  ctx.drawImage(image, 0, offset, image.width, image.height);
  ctx.restore();  
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// All arrays are [back, top, front]
export default function Cassette({ position, imageSRC, imageOffsetArray, multArray, backupColour, flip = false, loadingManager }: { position: number, imageSRC: string, imageOffsetArray: number[], multArray: number[], backupColour?: string, flip?: boolean, loadingManager: THREE.LoadingManager }) {
  const [imageOffsetBack, imageOffsetTop, imageOffsetFront] = imageOffsetArray;
  const [imageBackMult, imageTopMult, imageFrontMult] = multArray;
  let imageFrontBackupColour = backupColour || "#c2c2c2"

  const loaded = useLoader(
    THREE.TextureLoader,
    imageSRC,
    (loader) => {
      loader.manager = loadingManager;
    }
  );

  const materials = useMemo(() => {
    const plain = () => new THREE.MeshStandardMaterial({ color: "#cccccc" });
    const front = new THREE.MeshStandardMaterial({
      map: createCassetteTexture(loaded.image as HTMLImageElement, imageOffsetFront, [cassetteRatios.WIDTH, cassetteRatios.HEIGHT], imageFrontMult, true, imageFrontBackupColour),
    });

    const top = new THREE.MeshStandardMaterial({
      map: createCassetteTexture(loaded.image as HTMLImageElement, cassetteRatios.PERIMETER - cassetteRatios.HEIGHT + imageOffsetTop, [cassetteRatios.HEIGHT, cassetteRatios.DEPTH], imageTopMult, true),
    });

    const back = new THREE.MeshStandardMaterial({
      map: createCassetteTexture(loaded.image as HTMLImageElement, cassetteRatios.PERIMETER + 2 * cassetteRatios.DEPTH + imageOffsetBack, [cassetteRatios.WIDTH, cassetteRatios.HEIGHT], imageBackMult, false),
    });

    // order: right, left, top, bottom, FRONT, back
    return [plain(), plain(), top, plain(), front, back];
  }, [loaded, imageOffsetBack, imageOffsetTop, imageOffsetFront, imageTopMult, imageFrontMult, imageBackMult, imageFrontBackupColour, flip]);

  useEffect(() => () => {
    materials.forEach((material) => {
      material.map?.dispose();
      material.dispose();
    });
  }, [materials]);

  return (
    <mesh
      material={materials}
      position={[(position-5) * (cassetteRatios.DEPTH+0.2), 0, 0]}
      rotation={[0, flip ? Math.PI / 2 : -Math.PI / 2, 0]}
      frustumCulled
    >
      <boxGeometry args={[cassetteRatios.WIDTH, cassetteRatios.HEIGHT, cassetteRatios.DEPTH]} />
    </mesh>
  );
}