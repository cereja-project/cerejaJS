import React from "react";
import { createRoot } from "react-dom/client";
import { AudioPlayer, Card, Gallery, Tabs, VideoPlayer } from "cereja";
import "cereja/styles.css";
import "./page.css";

const asset = (path) => import.meta.env.BASE_URL + path;
const images = [
  ["coast", "Litoral"],
  ["mountains", "Montanhas"],
  ["forest", "Floresta"],
];
const sections = [
  {
    value: "video",
    label: "Vídeo",
    content: (
      <VideoPlayer
        label="Amostra de vídeo"
        source={{ type: "file", src: asset("media/sample.mp4") }}
        tracks={[
          {
            id: "pt",
            kind: "captions",
            src: asset("tracks/sample.vtt"),
            language: "pt-BR",
            label: "Português",
          },
        ]}
      />
    ),
  },
  {
    value: "audio",
    label: "Áudio",
    content: (
      <AudioPlayer
        label="Amostra de áudio"
        source={{ type: "file", src: asset("media/sample.mp3") }}
      />
    ),
  },
  {
    value: "image",
    label: "Galeria",
    content: (
      <Gallery
        items={images.map(([id, alt]) => ({
          id,
          src: asset(`illustrations/${id}.svg`),
          alt,
          caption: alt,
        }))}
      />
    ),
  },
];
function App() {
  return (
    <main>
      <header className="masthead">
        <span>ACERVO / 01</span>
        <span>CEREJA · COMPONENTES</span>
      </header>
      <div className="intro">
        <p className="eyebrow">EXEMPLO DE APLICAÇÃO</p>
        <h1>
          Acervo de mídia<span>.</span>
        </h1>
        <p>
          Vídeo com legendas, áudio e galeria em uma página construída com
          componentes do Cereja.
        </p>
      </div>
      <Card className="collection">
        <Tabs label="Tipos de mídia" items={sections} />
      </Card>
      <footer>
        React + <code>cereja</code> · arquivos demonstrativos servidos
        localmente
      </footer>
    </main>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
