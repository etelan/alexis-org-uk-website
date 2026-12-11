import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useLoader } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";
import { BackButton } from "../components/back-button";
import MusicControls from "../components/music-controls";
import './cassetteLibrary.css'

const W = 4.25 // x
const H = 2.75 // y
const D = 0.56 // z
const PERIMETER = H + 3*D

const lowResImageSRC = "/images/low_res/"

const cassetteData = [
  {
    title: "GREEN R.E.M",
    position: 0,
    image: "GREEN_REM",
    imageOffsetArray: [-0.47, 0.1, 0],
    multArray: [1, 1.5, 0.97],
    flip: false,
  },
  {
    title: "Music Without Edges",
    position: 1,
    image: "Robert_Cox_-_Music_Without_Edges",
    imageOffsetArray: [-0.5, 0.09, 0],
    multArray: [1, 1.8, 1.09],
    flip: false,
  },
  {
    title: "The Future Sound (Of London)",
    position: 3,
    image: "the_future_sound_of_london",
    imageOffsetArray: [0, 0.2, 0],
    multArray: [1, 2, 1.07],
    flip: true,
  },
  {
    title: "The Sugar Cubes",
    position: 10,
    image: "the_sugar_cubes_-_lifes_too_good",
    imageOffsetArray: [-0.3, 0.2, 0],
    multArray: [1, 2, 1.05],
    flip: true,
  },
  {
    title: "DX20V",
    position: 5,
    image: "DX20V_WAVE",
    imageOffsetArray: [0, 0.23, -0.1],
    multArray: [1, 2, 1],
    backupColour: "#232323",
    flip: false,
  },
  {
    title: "Rules For Radicals",
    position: 4,
    image: "trench_art_-_RULES_FOR_RADICALS",
    imageOffsetArray: [-0.32, 0.144, 0],
    multArray: [1, 1.7, 1.056],
    backupColour: "#c2c2c2",
    flip: false,
  },
  {
    title: "Artsy One",
    position: 7,
    image: "Loris_S_Sarid_-_Innis_Chonnel_-_WHERE_THE_ROUND_THINGS_LIVE",
    imageOffsetArray: [-0.35, 0.155, -0.22],
    multArray: [1, 1.8, 1],
    backupColour: "#c2c2c2",
    flip: false,
  },
  {
    title: "Tragic Tigres Sad Meltdown",
    position: 6,
    image: "Death_Is_Not_The_End_-_Tragic_Tigers_Sad_Meltdown",
    imageOffsetArray: [-0.4, 0.14, 0],
    multArray: [1, 1.8, 1],
    backupColour: "#c2c2c2",
    flip: false,
  },
  {
    title: "from heaven",
    position: 9,
    image: "exlruth_-_from_heaven",
    imageOffsetArray: [-0.45, 0.07, 0],
    multArray: [1, 1.5, 1.05],
    backupColour: "#c2c2c2",
    flip: true,
  },
  {
    title: "Esoteric Alchemy",
    position: 8,
    image: "Alchemy_-_Esoteric",
    imageOffsetArray: [-0.35, 0.181, 0],
    multArray: [1, 1.9, 1.016],
    flip: false,
  },
  {
    title: "Orchestral Rock",
    position: 2,
    image: "The_Sythesizer_Rock_Orchestra_-_Orchestral_Rock",
    imageOffsetArray: [-1.8, -0.37, 0],
    multArray: [1, 1.5, 0.94],
    backupColour: "#c2c2c2",
    flip: false,
  },
]

const cassetteSonglist = cassetteData.map(({ title }) => title);

// This creates our cassette texture from the image, with adjustable settings
function createCassetteTexture(image: HTMLImageElement, offset: number = 0, faceRatio: number[] = [W, H], heightMult: number=1, flip: boolean = false, base: string='#cccccc') {
  const canvasWidth = faceRatio[0] * 700;
  const canvasHeight = faceRatio[1] * 700 / heightMult;

  offset = offset == 0 ? 0 : (image.height / (PERIMETER / offset)) * -1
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
function Box({ position, imageSRC, imageOffsetArray, multArray, backupColour, flip = false, loadingManager }: { position: number, imageSRC: string, imageOffsetArray: number[], multArray: number[], backupColour?: string, flip?: boolean, loadingManager: THREE.LoadingManager }) {
  const imageOffsetBack = imageOffsetArray[0]
  const imageOffsetTop = imageOffsetArray[1]
  const imageOffsetFront = imageOffsetArray[2]
  const imageTopMult = multArray[1]
  const imageFrontMult = multArray[2]
  const imageBackMult = multArray[0]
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
      map: createCassetteTexture(loaded.image as HTMLImageElement, imageOffsetFront, [W, H], imageFrontMult, true, imageFrontBackupColour),
    });

    const top = new THREE.MeshStandardMaterial({
      map: createCassetteTexture(loaded.image as HTMLImageElement, PERIMETER - H + imageOffsetTop, [H, D], imageTopMult, true),
    });

    const back = new THREE.MeshStandardMaterial({
      map: createCassetteTexture(loaded.image as HTMLImageElement, PERIMETER + 2*D + imageOffsetBack, [W, H], imageBackMult, false),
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
      position={[(position-5) * (D+0.2), 0, 0]}
      rotation={[0, flip ? Math.PI / 2 : -Math.PI / 2, 0]}
      frustumCulled
    >
      <boxGeometry args={[W, H, D]} />
    </mesh>
  );
}

export default function App() {
  const [loading, setLoading] = useState({ progress: 0, active: true });

  const loadingManager = useMemo(() => {
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, itemsLoaded, itemsTotal) => {
      setLoading({ progress: itemsTotal === 0 ? 100 : (itemsLoaded / itemsTotal) * 100, active: true });
    };
    manager.onLoad = () => setLoading({ progress: 100, active: false });
    manager.onError = () => setLoading({ progress: 100, active: false });
    return manager;
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setLoading((current) => ({ ...current, active: false }));
    }, 15000);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div className="cassette-library">
      <BackButton light />
      <div className={`cassette-library__loading${loading.active ? "" : " cassette-library__loading--complete"}`} aria-live="polite">
          <div className="cassette-library__progress-container">
              <div className="cassette-library__progress-bar" style={{ width: `${loading.progress}%` }}></div>
          </div>
          <p className="cassette-library__status">Loaded {Math.round(loading.progress)}% of assets</p>
      </div>

      <Canvas
        camera={{ position: [0, 5.5, 0], fov: 60 }}
        dpr={[1, 1.5]}
        frameloop="demand"
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={1.5} />

        <MapControls
          enableZoom={false}
          enableRotate={false}
          enableDamping={false}
          onChange={(e) => {
            const controls = e?.target;
            if (
              controls &&
              typeof controls === "object" &&
              "target" in controls &&
              controls.target instanceof THREE.Vector3 &&
              "object" in controls &&
              controls.object instanceof THREE.Camera
            ) {
              controls.target.z = controls.object.position.z = 0;
            }
          }}
        />

        <Suspense fallback={null}>
          {cassetteData.map((cassette) => (
            <Box
              key={cassette.title}
              position={cassette.position}
              imageSRC={`${lowResImageSRC}${cassette.image}.WEBP`}
              imageOffsetArray={cassette.imageOffsetArray}
              multArray={cassette.multArray}
              backupColour={cassette.backupColour}
              flip={cassette.flip}
              loadingManager={loadingManager}
            />
          ))}
        </Suspense>
      </Canvas>
      <MusicControls
        songlist={cassetteSonglist}
        currentSongIndex={0}
        category="cassette"
      />
    </div>
  );
}
