function loadHeader(id) {
	$(id).load("header.html", function () {

		const header = document.querySelector("#header");
		const nav = header.querySelector("nav");

		// ナビゲーションの元の表示位置
		const fixedThreshold =
			nav.getBoundingClientRect().top + window.scrollY;

		// 固定時のレイアウト崩れを防ぐスペーサー
		let placeholder = null;

		function updateHeader() {

			if (window.scrollY >= fixedThreshold) {

				if (!nav.classList.contains("is-fixed")) {

					// ナビゲーションの高さを取得
					const navHeight = nav.offsetHeight;

					// 元の位置にスペーサーを配置
					placeholder = document.createElement("div");
					placeholder.style.height = navHeight + "px";

					nav.parentNode.insertBefore(placeholder, nav);

					// ナビゲーションを固定
					nav.classList.add("is-fixed");
				}

			} else {

				if (nav.classList.contains("is-fixed")) {

					// 固定を解除
					nav.classList.remove("is-fixed");

					// スペーサーを削除
					if (placeholder) {
						placeholder.remove();
						placeholder = null;
					}
				}
			}
		}

		// スクロールイベント
		window.addEventListener("scroll", updateHeader, {
			passive: true
		});

		// 読み込み時にも現在位置を確認
		updateHeader();
	});
}
function loadFooter(id) {
	$(id).load("footer.html");
}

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

/**
 * 履歴の種類とアイコン
 */
const experienceTypes = {
    join: {
        icon: "log-in",
        label: "入社"
    },
    resignation: {
        icon: "log-out",
        label: "退職"
    },
    "leave-of-absence": {
        icon: "bed",
        label: "休職"
    },
    "job-change": {
        icon: "arrow-left-right",
        label: "転職"
    },
    development: {
        icon: "code",
        label: "開発"
    },
    training: {
        icon: "graduation-cap",
        label: "研修"
    },
    "job-search": {
        icon: "briefcase",
        label: "転職活動中"
    },
    other: {
        icon: "circle-dot",
        label: "その他"
    }
};

/**
 * 経歴の日付を数値に変換
 * 例：2018.4 → 2018 * 12 + 4
 */
function convertExperienceDate(date) {

    if (!date) return 0;

    const parts = date.split(".");

    return Number(parts[0]) * 12 + Number(parts[1]);
}

/**
 * 経歴の期間表示
 */
function formatExperiencePeriod(start, end, type) {

    // 入社・退職は単月表示
    if (type === "join" || type === "resignation") {
        return start || "";
    }

    if (!start) return "";

    return start + " ～ " + (end || "現在");
}

/**
 * 履歴項目を生成
 */
function createExperienceItem(item) {

    const type = experienceTypes[item.type] || experienceTypes.other;

    const $item = $("<div>", {
        class: "experience_item"
    });

    // アイコン
    const $icon = $("<div>", {
        class: "experience_item_icon",
        "data-type": item.type
    });

    $("<i>", {
        class: "fa-solid fa-" + type.icon
    }).appendTo($icon);

    // 内容
    const $content = $("<div>", {
        class: "experience_item_content"
    });

    // タイトル
    const $title = $("<div>", {
        class: "experience_item_title"
    }).text(item.title);

    // 種別
    const $type = $("<span>", {
        class: "experience_type",
        "data-type": item.type
    }).text(type.label);

    // 期間
    const $period = $("<div>", {
        class: "experience_item_period"
    }).text(
        formatExperiencePeriod(
            item.date || item.start,
            item.end,
            item.type
        )
    );

    $content.append($title, $type, $period);

    // 説明
    if (item.description) {

        const $description = $("<div>", {
            class: "experience_item_description"
        }).text(item.description);

        $content.append($description);
    }

    $item.append($icon, $content);

    return $item;
}

/**
 * 会社単位の経歴を生成
 */
function createCompanyExperience(company) {

    const $company = $("<div>", {
        class: "experience_company_group"
    });

    // 会社ヘッダー
    const $header = $("<div>", {
        class: "experience_company_header"
    });

    // 会社アイコン
    const $companyIcon = $("<span>", {
        class: "experience_company_icon"
    });

    $("<i>", {
        class: "fa-solid fa-building"
    }).appendTo($companyIcon);

    // 会社名
    const $companyName = $("<div>", {
        class: "experience_company_name"
    }).text(company.name);

    // 在籍期間
    const $companyPeriod = $("<div>", {
        class: "experience_company_period"
    }).text(
        formatExperiencePeriod(
            company.start,
            company.end,
            "company"
        )
    );

    // 在籍状況
    const $status = $("<span>", {
        class: "experience_company_status"
    }).text(
        company.end ? "在籍終了" : "在籍中"
    );

    const $companyInfo = $("<div>", {
        class: "experience_company_info"
    });

    $companyInfo.append($companyName, $companyPeriod);

    $header.append(
        $companyIcon,
        $companyInfo,
        $status
    );

    $company.append($header);

    // 履歴を開始年月順にソート
    const history = [...company.history].sort(function(a, b) {

        const dateA = a.date || a.start;
        const dateB = b.date || b.start;

        return convertExperienceDate(dateA) -
               convertExperienceDate(dateB);
    });

    // 履歴一覧
    const $history = $("<div>", {
        class: "experience_history"
    });

    history.forEach(function(item) {

        $history.append(
            createExperienceItem(item)
        );

    });

    $company.append($history);

    return $company;
}

/**
 * 現在の状況を生成
 */
function createCurrentStatus(status) {

    const type = experienceTypes[status.type] || experienceTypes.other;

    const $company = $("<div>", {
        class: "experience_company_group experience_current_status"
    });

    const $header = $("<div>", {
        class: "experience_company_header"
    });

    // アイコン
    const $icon = $("<span>", {
        class: "experience_company_icon"
    });

    $("<i>", {
        class: "fa-solid fa-" + type.icon
    }).appendTo($icon);

    // 状況
    const $info = $("<div>", {
        class: "experience_company_info"
    });

    const $title = $("<div>", {
        class: "experience_company_name"
    }).text(status.title);

    const $period = $("<div>", {
        class: "experience_company_period"
    }).text(status.status);

    $info.append($title, $period);

    // ステータス
    const $badge = $("<span>", {
        class: "experience_company_status",
        "data-type": status.type
    }).text(type.label);

    $header.append(
        $icon,
        $info,
        $badge
    );

    $company.append($header);

    // 説明
    if (status.description) {

        const $description = $("<div>", {
            class: "experience_item_description"
        }).text(status.description);

        $company.append($description);
    }

    return $company;
}

/**
 * 経歴タイムライン生成
 *
 * @param {Array} experiences 経歴データ
 * @param {string|jQuery} target 表示先
 */
function createWorkExperience(experiences, target, currentStatus) {

    const $container = $(target);

    $container.empty();

    // 会社ごとの経歴
    experiences.forEach(function(company) {

        $container.append(
            createCompanyExperience(company)
        );

    });

    // 現在の状況
    if (currentStatus) {

        $container.append(
            createCurrentStatus(currentStatus)
        );

    }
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

	/**
	 * お問い合わせフォームの送信処理
	 */
	const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxrsiCeCzOML5aCZxU5p8B2ops42MU9g5jp7EjRs4OQR4-NuPEIWToBhRyz2agXh33XEg/exec";

	/**
	 * お問い合わせフォーム
	 */
	$("#contact_form").on("submit", async function(event) {

		event.preventDefault();

		const $form = $(this);
		const $button = $("#contact_submit");
		const $status = $("#contact_status");

		// 入力値
		const name = $("#contact_name").val().trim();
		const email = $("#contact_email").val().trim();
		const message = $("#contact_message").val().trim();
		const website = $("#contact_website").val().trim();

		// 表示を初期化
		$status
			.removeClass("is-success is-error")
			.text("");

		// 必須項目チェック
		if (!name || !email || !message) {
			$status
				.addClass("is-error")
				.text("必須項目を入力してください。");
			return;
		}

		// GASのURLチェック
		if (GAS_WEB_APP_URL === "ここにGASのウェブアプリURLを設定") {
			$status
				.addClass("is-error")
				.text("送信先が設定されていません。");
			return;
		}

		// 二重送信防止
		$button.prop("disabled", true).text("送信中...");

		try {

			const params = new URLSearchParams({
				name: name,
				email: email,
				message: message,
				website: website
			});

			await fetch(GAS_WEB_APP_URL, {
				method: "POST",
				mode: "no-cors",
				body: params
			});

			// リクエスト送信後の表示
			$status
				.addClass("is-success")
				.text("送信リクエストを送信しました。ありがとうございます。");

			$form[0].reset();

		} catch (error) {

			console.error("お問い合わせ送信エラー:", error);

			$status
				.addClass("is-error")
				.text("送信できませんでした。時間をおいて再度お試しください。");

		} finally {

			$button.prop("disabled", false).text("送信する");

		}
	});

});