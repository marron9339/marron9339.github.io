/**
 * 目次を作成する
 */
function createToc() {

	// 目次の親要素
	const toc = $("<div>", {
		id: "page_toc"
	});

	// 目次タイトル
	toc.append("<h2>目次</h2>");

	// 目次の最上位リスト
	const list = $("<ul>");

	// h2配下のリストを保持
	let currentH2List = null;

	// h2～h3を取得
	$("h2, h3").not("#page_toc h2").each(function(index) {

		const heading = $(this);
		const tagName = this.tagName.toLowerCase();

		// ジャンプ用IDを設定
		const id = "toc_heading_" + (index + 1);
		heading.attr("id", id);

		// 見出しの文字列
		const title = heading.text();

		// リンクを作成
		const link = $("<a>", {
			href: "#" + id,
			text: title
		});

		// リスト項目
		const item = $("<li>").append(link);

		// h2の場合
		if (tagName === "h2") {

			list.append(item);

			// h2配下のh3リストを作成
			currentH2List = $("<ul>");
			item.append(currentH2List);

		}
		// h3の場合
		else if (tagName === "h3") {

			// h2が存在する場合
			if (currentH2List !== null) {
				currentH2List.append(item);
			}
		}
	});

	toc.append(list);

	return toc;

}

function initTocFloating() {

	// 目次の配置場所
	const area = $("#toc_area");

	// 目次本体
	const toc = $("#page_toc");

	// 目次が存在しない場合は終了
	if (area.length === 0 || toc.length === 0) {
		return;
	}

	// フローティング開始位置
	const startTop = area.offset().top;

	// 画面上部からの距離
	const topOffset = 20;

	/**
	 * スクロール時の処理
	 */
	function updateTocPosition() {

		const scrollTop = $(window).scrollTop();

		// フローティング開始前
		if (scrollTop + topOffset < startTop) {

			// 通常の配置に戻す
			toc.css({
				position: "static",
				top: "",
				left: "",
				width: ""
			});

			// 元の領域の高さを解除
			area.css({
				height: ""
			});

		}
		// フローティング開始後
		else {

			// 目次の高さを取得
			const tocHeight = toc.outerHeight();

			// 元の領域の高さを維持
			area.css({
				height: tocHeight
			});

			// 元の領域の位置と幅を取得
			const areaOffset = area.offset();
			const areaWidth = area.outerWidth();

			// 目次を固定
			toc.css({
				position: "fixed",
				top: topOffset,
				left: areaOffset.left,
				width: areaWidth
			});

		}

	}

	// スクロールイベント
	$(window)
		.off("scroll.tocFloating")
		.on("scroll.tocFloating", updateTocPosition);

	// ウィンドウサイズ変更時
	$(window)
		.off("resize.tocFloating")
		.on("resize.tocFloating", updateTocPosition);

	// 初回実行
	updateTocPosition();

}

// HTML読み込み完了後に実行
$(function() {
	// コピーボタン押下時の処理
	document.querySelectorAll('.copy_button__btn').forEach((btn) => {
		const origin = btn.textContent;
		btn.addEventListener('click', async () => {
			const wrap = btn.closest('.copy_button');
			const target = wrap ? wrap.querySelector(btn.getAttribute('data-copy-target') || 'code') : null;
			await navigator.clipboard.writeText(target ? target.textContent : '');
			btn.textContent = '完了';
			btn.classList.add('is-copied');
			setTimeout(() => { btn.textContent = origin; btn.classList.remove('is-copied'); }, 2000);
		});
	});
});