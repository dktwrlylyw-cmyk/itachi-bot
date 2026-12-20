let games = {};

const handler = async (m, { conn, text }) => {
  const chat = m.chat;
  const args = text?.trim().toLowerCase();

  if (args === "حذف" || args === "delete") {
    if (!games[chat]) return m.reply("❌ لا توجد لعبة حالياً.");

    if (games[chat].p1 !== m.sender && games[chat].p2 !== m.sender) {
      return m.reply("❌ فقط اللاعبين يمكنهم حذف اللعبة.");
    }

    delete games[chat];
    return m.reply("🗑️ تم حذف اللعبة.");
  }


  if (!games[chat]) {

    games[chat] = {
      p1: m.sender,
      p2: null,
      board: Array(9).fill(null),
      turn: "X"
    };

    return conn.sendMessage(chat,{
      text:
`🎮 *تم إنشاء لعبة XO*

❌ اللاعب:
@${m.sender.split("@")[0]}

في انتظار لاعب ثاني...

اكتب *.اكس* للانضمام`,
      mentions:[m.sender]
    });
  }


  const game = games[chat];


  if (!game.p2) {

    if (game.p1 === m.sender)
      return m.reply("❌ لا يمكنك اللعب ضد نفسك.");

    game.p2 = m.sender;

    return conn.sendMessage(chat,{
      text:
`🔥 *بدأت لعبة XO*

❌ @${game.p1.split("@")[0]}
⭕ @${game.p2.split("@")[0]}


${drawBoard(game.board)}

دور ❌
اكتب رقم من 1 إلى 9`,
      mentions:[game.p1,game.p2]
    });

  }


  return m.reply("❌ توجد لعبة شغالة بالفعل.");
};



handler.before = async (m,{conn})=>{

  const game = games[m.chat];

  if(!game || !game.p2) return false;


  const player = game.turn === "X" ? game.p1 : game.p2;


  if(m.sender !== player) return false;


  const move = Number(m.text)-1;


  if(isNaN(move) || move < 0 || move > 8)
    return false;


  if(game.board[move])
  {
    await m.reply("❌ المكان مستخدم.");
    return true;
  }


  game.board[move] = game.turn;



  const win = checkWinner(game.board);



  if(win || game.board.every(x=>x)){


    let msg = drawBoard(game.board);


    if(win){

      const winner = win==="X" ? game.p1 : game.p2;

      msg += `\n🏆 الفائز: @${winner.split("@")[0]}`;

      await conn.sendMessage(m.chat,{
        text:msg,
        mentions:[winner]
      });


    }else{

      await conn.sendMessage(m.chat,{
        text:msg+"\n🤝 تعادل!"
      });

    }


    delete games[m.chat];

    return true;

  }



  game.turn = game.turn==="X" ? "O" : "X";


  const next = game.turn==="X" ? game.p1 : game.p2;


  await conn.sendMessage(m.chat,{
    text:
`${drawBoard(game.board)}

دور:
@${next.split("@")[0]}
${game.turn==="X"?"❌":"⭕"}`,
    mentions:[next]
  });


  return true;

};



handler.command = ["اكس","xo"];
handler.category = "games";
handler.usage = ["اكس"];
handler.usePrefix = true;

export default handler;



function drawBoard(b){

const n=[
"1️⃣","2️⃣","3️⃣",
"4️⃣","5️⃣","6️⃣",
"7️⃣","8️⃣","9️⃣"
];


const x = i =>
b[i]==="X" ? "❌" :
b[i]==="O" ? "⭕" :
n[i];


return `
${x(0)} | ${x(1)} | ${x(2)}
${x(3)} | ${x(4)} | ${x(5)}
${x(6)} | ${x(7)} | ${x(8)}
`;

}



function checkWinner(b){

const lines=[
[0,1,2],
[3,4,5],
[6,7,8],
[0,3,6],
[1,4,7],
[2,5,8],
[0,4,8],
[2,4,6]
];


for(const [a,c,d] of lines){

if(
b[a] &&
b[a]===b[c] &&
b[a]===b[d]
)
return b[a];

}


return null;

}