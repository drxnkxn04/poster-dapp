"use client";

import { useEffect, useMemo, useState } from "react";
import Web3 from "web3";

// 🔹 Адрес контракта Poster в Sepolia
const CONTRACT_ADDRESS = "0x84411F66A87ADb24d124b9048a9c7050DFBdDBfc";

// 🔹 ABI контракта (из Poster.json / Etherscan)
const CONTRACT_ABI = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "content",
        "type": "string"
      },
      {
        "indexed": true,
        "internalType": "string",
        "name": "tag",
        "type": "string"
      }
    ],
    "name": "NewPost",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "content",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "tag",
        "type": "string"
      }
    ],
    "name": "post",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as any[];

type Post = {
  txHash: string;
  user: string;
  content: string;
  tag: string;
  blockNumber: number;
};

export default function Home() {
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [userAddress, setUserAddress] = useState<string>("");
  const [status, setStatus] = useState<string>("");

  const [content, setContent] = useState("");
  const [tag, setTag] = useState("");

  const [posts, setPosts] = useState<Post[]>([]);
  const [filterTag, setFilterTag] = useState<string>("");

  const contract = useMemo(() => {
    if (!web3) return null;
    return new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
  }, [web3]);

  // 🔹 Подключение MetaMask
  const connect = async () => {
    try {
      const eth = (window as any).ethereum;
      if (!eth) {
        setStatus("MetaMask не найден. Установи MetaMask.");
        return;
      }
      const w3 = new Web3(eth);
      const accounts: string[] = await eth.request({
        method: "eth_requestAccounts",
      });
      setWeb3(w3);
      setUserAddress(accounts[0] ?? "");
      setStatus("Подключено");
    } catch (e: any) {
      setStatus(`Ошибка подключения: ${e?.message ?? e}`);
    }
  };

  // 🔹 Загрузка постов из событий
  const loadPosts = async () => {
    if (!contract) return;
    try {
      setStatus("Загружаю посты...");
      const events = await contract.getPastEvents("NewPost", {
        fromBlock: 0,
        toBlock: "latest",
      });

      const mapped: Post[] = events
        .map((ev: any) => ({
          txHash: ev.transactionHash,
          user: ev.returnValues.user,
          content: ev.returnValues.content,
          tag: ev.returnValues.tag, // hash (indexed)
          blockNumber: Number(ev.blockNumber),
        }))
        .sort((a, b) => b.blockNumber - a.blockNumber);

      setPosts(mapped);
      setStatus(`Готово. Постов: ${mapped.length}`);
    } catch (e: any) {
      setStatus(`Ошибка загрузки: ${e?.message ?? e}`);
    }
  };

  // 🔹 Отправка поста
  const sendPost = async () => {
    if (!contract || !userAddress) {
      setStatus("Сначала нажми Connect");
      return;
    }
    if (!content.trim() || !tag.trim()) {
      setStatus("Заполни content и tag");
      return;
    }

    try {
      setStatus("Отправляю транзакцию...");
      await contract.methods.post(content, tag).send({
        from: userAddress,
      });
      setContent("");
      setTag("");
      await loadPosts();
      setStatus("Пост отправлен");
    } catch (e: any) {
      setStatus(`Ошибка отправки: ${e?.message ?? e}`);
    }
  };

  useEffect(() => {
    if (contract) loadPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract]);

  const visiblePosts = useMemo(() => {
    const f = filterTag.trim();
    if (!f) return posts;
    return posts.filter((p) => p.tag.toLowerCase() === f.toLowerCase());
  }, [posts, filterTag]);

  return (
    <div className="min-h-screen bg-zinc-50 p-6 text-zinc-900">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Poster dApp (Sepolia)</h1>

        <div className="border rounded p-4 bg-white space-y-2">
          <button
            onClick={connect}
            className="px-3 py-2 rounded bg-zinc-900 text-white"
          >
            Connect
          </button>
          <div className="text-sm">
            <div><b>Account:</b> {userAddress || "не подключен"}</div>
            <div><b>Status:</b> {status}</div>
          </div>
        </div>

        <div className="border rounded p-4 bg-white space-y-2">
          <h2 className="font-semibold">Новый пост</h2>
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="content"
            className="w-full border rounded px-3 py-2"
          />
          <input
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="tag"
            className="w-full border rounded px-3 py-2"
          />
          <button
            onClick={sendPost}
            className="px-3 py-2 rounded bg-emerald-600 text-white"
          >
            Post
          </button>
        </div>

        <div className="border rounded p-4 bg-white space-y-2">
          <h2 className="font-semibold">Посты</h2>
          <input
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            placeholder="Фильтр по tag (hash)"
            className="w-full border rounded px-3 py-2"
          />
          {visiblePosts.map((p) => (
            <div key={p.txHash} className="border rounded p-3">
              <div className="text-sm"><b>User:</b> {p.user}</div>
              <div className="text-sm"><b>Tag:</b> {p.tag}</div>
              <div className="mt-2">{p.content}</div>
            </div>
          ))}
          {visiblePosts.length === 0 && (
            <div className="text-sm text-zinc-500">Постов нет</div>
          )}
        </div>

        <div className="text-xs text-zinc-600">
          ℹ️ tag — indexed, поэтому отображается и фильтруется как hash.
        </div>
      </div>
    </div>
  );
}
