import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useLoader } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";

import BackButton from "../../components/back-button/back-button";
import MusicControls from "../../components/cassette-components/music-controls/music-controls";
import Cassette from "~/components/cassette-components/cassette";

import { cassetteData } from "../../components/cassette-components/data/cassette-data";

import './cassetteLibrary.css'

const lowResImageSRC = "/images/low_res/"

const cassetteSonglist = cassetteData.map(({ title }) => title);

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
            <Cassette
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
