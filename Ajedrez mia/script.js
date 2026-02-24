const game = new Chess();
const statusText = document.getElementById("status");

const params = new URLSearchParams(window.location.search);
let sala = params.get("sala");

// si no existe sala, crear una automática
if(!sala){
  sala = Math.random().toString(36).substring(2,8);
  window.location.search = "?sala=" + sala;
}

statusText.innerHTML =
"Comparte este link ❤️:<br>" + window.location.href;

const peer = new Peer(sala);

let conn;

peer.on('open', id=>{
  // intentar conectarse a la misma sala
  conn = peer.connect(sala+"-host");

  conn.on('open', ()=>{
    statusText.innerText="Conectado ❤️";
  });

  conn.on('data', move=>{
    game.move(move);
    board.position(game.fen());
  });
});

// crear host si nadie existe
peer.on('error', ()=>{
  const host = new Peer(sala+"-host");

  host.on('connection', connection=>{
    conn = connection;
    statusText.innerText="Conectado ❤️";

    conn.on('data', move=>{
      game.move(move);
      board.position(game.fen());
    });
  });
});

const board = Chessboard('board',{
  draggable:true,
  position:'start',

  onDrop:(source,target)=>{
    const move = game.move({
      from:source,
      to:target,
      promotion:'q'
    });

    if(move===null) return 'snapback';

    if(conn){
      conn.send(move);
    }
  }
});