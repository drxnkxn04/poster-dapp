Скрипт для запуска
1. Запуск смарт-контракта (poster-contract)
Перейти в папку контракта
cd C:\Users\ivanv\poster-project\poster-contract
Установить зависимости (один раз)
npm install
Запустить тесты
npx hardhat test
(Это не запускает сайт, а проверяет, что контракт рабочий)
2. Деплой контракта (если нужен заново)
Делается не каждый раз, а только если хочешь новый адрес
npx hardhat ignition deploy ignition/modules/Poster-deploy.ts --network sepolia
3. Запуск пользовательского интерфейса
Перейти в папку UI
cd C:\Users\ivanv\poster-project\poster-ui
npm install
Запустить сайт
npm run dev

-> https://localhost:3000
Кран
https://cloud.google.com/application/web3/faucet/ethereum/sepolia