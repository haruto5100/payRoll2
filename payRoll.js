document.addEventListener('DOMContentLoaded', () => {
    // タブの切り替え
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

    const selectTab = (selectedTab) => {
        tabs.forEach((tab) => {
            const isSelected = tab === selectedTab;
            tab.setAttribute('aria-selected', String(isSelected));
            tab.tabIndex = isSelected ? 0 : -1;
            document.getElementById(tab.getAttribute('aria-controls')).hidden = !isSelected;
        });
        window.scrollTo(0, 0);
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => selectTab(tab));
        // 左右の矢印キーでも切り替えられるようにする
        tab.addEventListener('keydown', (event) => {
            const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
            if (!step) return;
            event.preventDefault();
            const nextTab = tabs[(index + step + tabs.length) % tabs.length];
            selectTab(nextTab);
            nextTab.focus();
        });
    });

    // 単価と勤務データをブラウザに保存し、次回開いたときに復元する
    const STORAGE_KEY = 'payRoll2';
    const savedInputs = Array.from(document.querySelectorAll('.field input'));

    const loadValues = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch {
            return {}; // 保存データが壊れている、または保存機能が使えない場合は初期値で動かす
        }
    };

    const saveValues = () => {
        // 空欄は保存しない（単価を空欄にした場合、次回は初期値に戻る）
        const values = {};
        savedInputs.forEach((input) => {
            if (input.value !== '') values[input.id] = input.value;
        });
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
        } catch {
            // 保存できない環境でも計算は続けられるようにする
        }
    };

    const storedValues = loadValues();
    savedInputs.forEach((input) => {
        if (storedValues[input.id] !== undefined) input.value = storedValues[input.id];
        input.addEventListener('input', saveValues);
    });

    // 配色の選択と保存（保存した配色の反映は index.html の先頭で行う）
    const THEME_KEY = 'payRoll2-theme';

    // スマホのステータスバーの色を、選んだ配色の背景に合わせる
    const updateStatusBarColor = () => {
        const color = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
        document.querySelector('meta[name="theme-color"]').content = color;
    };
    updateStatusBarColor();

    document.querySelectorAll('input[name="theme"]').forEach((radio) => {
        radio.checked = radio.value === (document.documentElement.dataset.theme || 'blue');
        radio.addEventListener('change', () => {
            document.documentElement.dataset.theme = radio.value;
            updateStatusBarColor();
            try {
                localStorage.setItem(THEME_KEY, radio.value);
            } catch {
                // 保存できない環境でも配色の切り替えは続けられるようにする
            }
        });
    });

    // ボタンのクリックイベントリスナー
    const calculateButton = document.getElementById('calculate');
    const resultElement = document.getElementById('result');

    calculateButton.addEventListener('click', () => {
        // 時給の設定を取得
        const komaRate = parseFloat(document.getElementById('komaRate').value) || 0;
        const procraRate = parseFloat(document.getElementById('procraRate').value) || 0;
        const dailyAllowanceRate = parseFloat(document.getElementById('dailyAllowanceRate').value) || 0;
        const adminAllowanceRate = parseFloat(document.getElementById('adminAllowanceRate').value) || 0;

        // 入力値を取得
        const koma = parseInt(document.getElementById('koma').value) || 0;
        const procra = parseInt(document.getElementById('procra').value) || 0;
        const dailyAllowance = parseFloat(document.getElementById('dailyAllowance').value) || 0;
        const adminAllowance = parseFloat(document.getElementById('adminAllowance').value) || 0;

        // 給与計算ロジック
        const salary = (koma * komaRate) +
                       (procra * procraRate) +
                       (dailyAllowance * dailyAllowanceRate) +
                       (adminAllowance * adminAllowanceRate);

        // 結果を表示し、アニメーションを追加
        resultElement.textContent = `--- 円`; // 一度リセット
        resultElement.classList.remove('active'); // アニメーションクラスをリセット
        
        // 短い遅延後に値をセットし、アニメーションクラスを追加
        setTimeout(() => {
            resultElement.textContent = `${Math.round(salary).toLocaleString('ja-JP')} 円`;
            resultElement.classList.add('active');
        }, 50); // わずかな遅延
    });
});