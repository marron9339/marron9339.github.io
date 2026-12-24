/**
 * 目次を作成する
 */
function createToc() {

	// 目次の親要素
	const toc = $("<div>", {
		id: "page_toc"
	});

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


/**
 * リンクカード生成関数
 *
 * @param {Object} options
 * @param {string} options.title       カードタイトル
 * @param {string} options.url         リンク先URL
 * @param {string} options.image       サムネイル画像URL
 * @param {string} options.domain      表示するドメイン名（省略可能）
 * @param {string} options.icon        リンクアイコンURL（省略可能）
 * @param {string} options.target      リンクの開き方（省略可能）
 * @returns {jQuery} 生成したリンクカード
 */
function createLinkCard(options) {

    // オプションの初期値
    const settings = $.extend({
        title: "リンク",
        url: "#",
        image: "",
        domain: "",
        icon: "images/editor_link.svg",
        target: "_blank"
    }, options);

    // URLからドメイン名を取得
    let domain = settings.domain;

    if (!domain) {
        try {
            domain = new URL(settings.url, window.location.href).hostname;
        } catch (e) {
            domain = settings.url;
        }
    }

    // カードのルート要素
    const $root = $("<div>", {
        class: "card_root"
    });

    // article
    const $article = $("<article>", {
        class: "card_wrap",
        contenteditable: "false"
    });

    // リンク
    const $link = $("<a>", {
        class: "card_link",
        href: settings.url,
        target: settings.target
    });

    if (settings.target === "_blank") {
        $link.attr("rel", "noopener noreferrer");
    }

    // テキスト部分
    const $content = $("<span>", {
        class: "card_content"
    });

    // タイトル
    const $title = $("<span>", {
        class: "card_title"
    }).text(settings.title);

    // URL表示部分
    const $url = $("<span>", {
        class: "card_url"
    });

    // URLアイコン
    const $iconWrap = $("<span>", {
        class: "card_url_icon_wrap"
    });

    const $icon = $("<img>", {
        class: "card_url_icon",
        alt: "リンク",
        height: 20,
        width: 20,
        loading: "lazy",
        src: settings.icon
    });

    // ドメイン名
    const $urlText = $("<span>", {
        class: "card_url_text"
    }).text(domain);

    // 要素の組み立て
    $iconWrap.append($icon);
    $url.append($iconWrap, $urlText);
    $content.append($title, $url);

    // 画像部分（画像が指定されている場合のみ生成）
    if (settings.image) {

        const $imageWrap = $("<span>", {
            class: "card_image_wrap"
        });

        const $image = $("<img>", {
            class: "card_image",
            "data-ogp-card-image": "",
            alt: settings.title,
            height: 120,
            width: 120,
            loading: "lazy",
            src: settings.image
        });

        $imageWrap.append($image);
        $link.append($content, $imageWrap);

    } else {
        $link.append($content);
    }

    // 最終的な組み立て
    $article.append($link);
    $root.append($article);

    return $root;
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