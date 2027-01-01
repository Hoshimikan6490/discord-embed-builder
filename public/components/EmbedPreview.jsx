import React, { useState, useEffect, useRef } from 'react';
import { parseMarkdown } from '../utils/markdown.js';

/**
 * Render V2 Components Preview
 */
function renderV2Preview(v2Data) {
	return (
		<div
			className="pa3 bg-dark-gray"
			style={{ backgroundColor: '#36393f', minHeight: '300px' }}
		>
			<div className="flex items-start" style={{ maxWidth: '576px' }}>
				<img
					src="./assets/images/discord_logo.png"
					alt="Bot Avatar"
					style={{
						width: '40px',
						height: '40px',
						borderRadius: '50%',
						marginRight: '16px',
						backgroundColor: '#5865f2',
						padding: '8px',
						flexShrink: 0,
					}}
					onError={(e) => {
						e.target.src = './assets/images/discord_logo.svg';
						e.target.onerror = null;
					}}
				/>
				<div style={{ flex: 1, minWidth: 0 }}>
					<div className="flex items-center" style={{ marginBottom: '2px' }}>
						<span
							style={{
								color: '#ffffff',
								fontWeight: 500,
								fontSize: '16px',
								marginRight: '6px',
							}}
						>
							Discord Bot
						</span>
						<span
							style={{
								backgroundColor: '#5865f2',
								color: '#ffffff',
								fontSize: '10px',
								fontWeight: 500,
								padding: '2px 4px',
								borderRadius: '3px',
								textTransform: 'uppercase',
							}}
						>
							BOT
						</span>
						<span
							style={{
								color: '#a3a6aa',
								fontSize: '12px',
								marginLeft: '6px',
							}}
						>
							{moment().format('LT')}
						</span>
					</div>

					{v2Data.containers.map((container, index) =>
						(() => {
							const singleMediaGallery =
								container.components?.length === 1 &&
								container.components[0]?.type === 'media_gallery' &&
								(container.components[0]?.items?.length || 0) === 1;

							return (
								<div
									key={index}
									style={{
										backgroundColor: '#2f3136',
										borderLeft: container.color
											? `4px solid ${container.color}`
											: '4px solid #202225',
										borderRadius: '4px',
										padding: '12px',
										marginBottom: '8px',
										width: singleMediaGallery ? '75%' : '100%',
										maxWidth: '100%',
										filter: container.spoiler ? 'blur(8px)' : 'none',
										cursor: container.spoiler ? 'pointer' : 'default',
									}}
								>
									{renderContainerComponents(container)}
								</div>
							);
						})(),
					)}
				</div>
			</div>
		</div>
	);
}

function renderContainerComponents(container) {
	if (!container.components || container.components.length === 0) {
		return (
			<div style={{ color: '#72767d', fontSize: '14px' }}>
				コンポーネントがありません
			</div>
		);
	}

	return container.components.map((component, index) => (
		<div key={index} style={{ marginBottom: '8px' }}>
			{renderComponent(component)}
		</div>
	));
}

function renderComponent(component) {
	switch (component.type) {
		case 'section':
			return renderSection(component);
		case 'text_display':
			return renderTextDisplay(component);
		case 'separator':
			return renderSeparator(component);
		case 'media_gallery':
			return renderMediaGallery(component);
		case 'file':
			return renderFile(component);
		case 'action_row':
			return renderActionRow(component);
		default:
			return (
				<div style={{ color: '#72767d', fontSize: '12px' }}>
					未対応のコンポーネント: {component.type}
				</div>
			);
	}
}

function renderSection(section) {
	return (
		<div
			style={{
				display: 'flex',
				gap: '12px',
				alignItems: 'flex-start',
			}}
		>
			<div style={{ flex: 1 }}>
				{section.components?.map((textDisplay, index) => (
					<div key={index} style={{ marginBottom: '4px' }}>
						{renderTextDisplay(textDisplay)}
					</div>
				))}
			</div>
			{section.accessory && (
				<div style={{ flexShrink: 0 }}>
					{renderAccessory(section.accessory)}
				</div>
			)}
		</div>
	);
}

function renderTextDisplay(textDisplay) {
	return (
		<div
			style={{
				color: '#dcddde',
				fontSize: '14px',
				lineHeight: '1.375',
				wordWrap: 'break-word',
			}}
			dangerouslySetInnerHTML={{
				__html: parseMarkdown(textDisplay.content || ''),
			}}
		/>
	);
}

function renderSeparator(separator) {
	const spacingMap = { 1: '8px', 2: '16px', 3: '24px' };
	return (
		<div
			style={{
				borderBottom: '1px solid #4f545c',
				margin: `${spacingMap[separator.spacing] || '8px'} 0`,
			}}
		/>
	);
}

function renderMediaGallery(gallery) {
	if (!gallery.items || gallery.items.length === 0) {
		return (
			<div style={{ color: '#72767d', fontSize: '12px' }}>
				メディアアイテムがありません
			</div>
		);
	}

	const items = gallery.items.slice(0, 10);
	const gap = '8px';

	const renderMediaImage = (item, index, options = {}) => {
		const { crop = false, aspectRatio, extraStyle } = options;
		return (
			<img
				key={index}
				src={item.media?.url}
				alt={item.description || 'media'}
				style={{
					width: '100%',
					display: 'block',
					borderRadius: '8px',
					objectFit: crop ? 'cover' : 'contain',
					aspectRatio: aspectRatio || undefined,
					backgroundColor: '#202225',
					filter: item.spoiler ? 'blur(8px)' : 'none',
					cursor: item.spoiler ? 'pointer' : 'default',
					...(extraStyle || {}),
				}}
				onError={(e) => (e.target.style.display = 'none')}
			/>
		);
	};

	const renderThreeColumnGrid = (gridItems, options = {}) => (
		<div
			style={{
				display: 'grid',
				gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
				gap,
			}}
		>
			{gridItems.map((item, index) => (
				<div key={index}>{renderMediaImage(item, index, options)}</div>
			))}
		</div>
	);

	if (items.length === 1) {
		return (
			<div style={{ width: '75%', maxWidth: '100%' }}>
				{renderMediaImage(items[0], 0)}
			</div>
		);
	}

	if (items.length === 2) {
		return (
			<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap }}>
				{items.map((item, index) => (
					<div key={index}>{renderMediaImage(item, index)}</div>
				))}
			</div>
		);
	}

	if (items.length === 3) {
		return (
			<div
				style={{
					display: 'grid',
					gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
					gap,
					alignItems: 'stretch',
					aspectRatio: '16 / 9',
					minHeight: '220px',
				}}
			>
				<div style={{ minHeight: 0 }}>
					{renderMediaImage(items[0], 0, {
						crop: true,
						extraStyle: {
							height: '100%',
							objectPosition: 'center',
						},
					})}
				</div>
				<div
					style={{
						display: 'grid',
						gridTemplateRows: '1fr 1fr',
						gap,
						minHeight: 0,
					}}
				>
					<div style={{ minHeight: 0 }}>
						{renderMediaImage(items[1], 1, {
							crop: true,
							extraStyle: {
								height: '100%',
								objectPosition: 'center',
							},
						})}
					</div>
					<div style={{ minHeight: 0 }}>
						{renderMediaImage(items[2], 2, {
							crop: true,
							extraStyle: {
								height: '100%',
								objectPosition: 'center',
							},
						})}
					</div>
				</div>
			</div>
		);
	}

	if (items.length === 4) {
		return (
			<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap }}>
				{items.map((item, index) => (
					<div key={index}>
						{renderMediaImage(item, index, {
							crop: true,
							aspectRatio: '2 / 1',
						})}
					</div>
				))}
			</div>
		);
	}

	if (items.length === 5) {
		return (
			<div style={{ display: 'flex', flexDirection: 'column', gap }}>
				<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap }}>
					<div>{renderMediaImage(items[0], 0)}</div>
					<div>{renderMediaImage(items[1], 1)}</div>
				</div>
				<div
					style={{
						display: 'grid',
						gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
						gap,
					}}
				>
					{items.slice(2).map((item, index) => (
						<div key={index}>{renderMediaImage(item, index + 2)}</div>
					))}
				</div>
			</div>
		);
	}

	if (items.length === 6) {
		return renderThreeColumnGrid(items);
	}

	if (items.length === 7) {
		return (
			<div style={{ display: 'flex', flexDirection: 'column', gap }}>
				<div style={{ width: '100%', maxWidth: '100%' }}>
					{renderMediaImage(items[0], 0, { crop: true, aspectRatio: '2 / 1' })}
				</div>
				{renderThreeColumnGrid(items.slice(1, 7))}
			</div>
		);
	}

	if (items.length === 8) {
		return (
			<div style={{ display: 'flex', flexDirection: 'column', gap }}>
				<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap }}>
					<div>{renderMediaImage(items[0], 0)}</div>
					<div>{renderMediaImage(items[1], 1)}</div>
				</div>
				{renderThreeColumnGrid(items.slice(2, 8))}
			</div>
		);
	}

	if (items.length === 9) {
		return renderThreeColumnGrid(items);
	}

	return (
		<div style={{ display: 'flex', flexDirection: 'column', gap }}>
			<div style={{ width: '100%', maxWidth: '100%' }}>
				{renderMediaImage(items[0], 0, { crop: true, aspectRatio: '2 / 1' })}
			</div>
			{renderThreeColumnGrid(items.slice(1, 10))}
		</div>
	);
}

function renderFile(file) {
	const filename =
		file.file?.url?.replace(/^attachment:\/\//, '') || file.filename || 'file.txt';

	return (
		<div
			style={{
				backgroundColor: '#202225',
				border: '1px solid #4f545c',
				borderRadius: '4px',
				padding: '8px 12px',
				display: 'inline-flex',
				alignItems: 'center',
				gap: '8px',
			}}
		>
			<svg width="24" height="24" viewBox="0 0 24 24" fill="#b5bac1">
				<path d="M13 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V9L13 2Z" />
				<path d="M13 2V9H20" fill="#2f3136" />
			</svg>
			<div>
				<div style={{ color: '#00aff4', fontSize: '14px', fontWeight: 500 }}>
					{filename}
				</div>
			</div>
		</div>
	);
}

function renderActionRow(actionRow) {
	if (!actionRow.components || actionRow.components.length === 0) {
		return null;
	}

	return (
		<div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
			{actionRow.components.map((component, index) => (
				<div key={index}>{renderActionComponent(component)}</div>
			))}
		</div>
	);
}

function renderActionComponent(component) {
	if (component.type === 'button' || component.type === 2) {
		return renderButton(component);
	} else if (component.type === 25) {
		return <ActionOverflowPreview menu={component} />;
	} else if ([3, 5, 6, 7, 8, 'select', 'string_select'].includes(component.type)) {
		return <ActionSelectPreview select={component} />;
	}
	return null;
}

function renderButton(button) {
	const getButtonStyle = (style) => {
		const baseStyle = {
			padding: '2px 16px',
			minHeight: '32px',
			borderRadius: '3px',
			fontWeight: 500,
			fontSize: '14px',
			border: 'none',
			cursor: button.disabled ? 'not-allowed' : 'pointer',
			opacity: button.disabled ? 0.5 : 1,
			textDecoration: 'none',
			display: 'inline-flex',
			alignItems: 'center',
			justifyContent: 'center',
		};

		switch (style) {
			case 1: // Primary
				return { ...baseStyle, backgroundColor: '#5865f2', color: '#ffffff' };
			case 2: // Secondary
				return { ...baseStyle, backgroundColor: '#4e5058', color: '#ffffff' };
			case 3: // Success
				return { ...baseStyle, backgroundColor: '#248046', color: '#ffffff' };
			case 4: // Danger
				return { ...baseStyle, backgroundColor: '#da373c', color: '#ffffff' };
			case 5: // Link
				return { ...baseStyle, backgroundColor: '#4e5058', color: '#ffffff' };
			default:
				return baseStyle;
		}
	};

	const buttonStyle = getButtonStyle(button.style);

	return (
		<button style={buttonStyle} disabled={button.disabled}>
			{button.label || 'ボタン'}
		</button>
	);
}

function ActionSelectPreview({ select }) {
	const detailsRef = useRef(null);
	const [isOpen, setIsOpen] = useState(false);
	const options = select.type === 3 ? (select.options || []) : getSampleSelectOptions(select.type);
	const [selectedOptions, setSelectedOptions] = useState(() => (select.options || []).filter((option) => option.default).map((option) => option.value));
	const selectNames = { 3: '項目を選択', 5: 'ユーザーを選択', 6: 'ロールを選択', 7: 'ユーザーまたはロールを選択', 8: 'チャンネルを選択' };
	const optionName = (option) => option.label || option.value;
	const selectedLabels = selectedOptions.map((value) => options.find((option) => option.value === value)).filter(Boolean).map(optionName);
	const displayedValue = selectedLabels.length ? selectedLabels.join(', ') : (select.placeholder || selectNames[select.type] || '項目を選択');
	useEffect(() => {
		if (!isOpen) return undefined;
		const closeOnOutsideClick = (event) => {
			if (!detailsRef.current?.contains(event.target)) {
				detailsRef.current.open = false;
				setIsOpen(false);
			}
		};
		document.addEventListener('pointerdown', closeOnOutsideClick);
		return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
	}, [isOpen]);
	const chooseOption = (option) => {
		if (select.disabled) return;
		const isSelected = selectedOptions.includes(option.value);
		if ((select.max_values || 1) > 1) {
			if (isSelected) {
				if (selectedOptions.length > (select.min_values ?? 1)) setSelectedOptions(selectedOptions.filter((value) => value !== option.value));
			} else if (selectedOptions.length < (select.max_values || 1)) {
				setSelectedOptions([...selectedOptions, option.value]);
			}
			return;
		}
		setSelectedOptions([option.value]);
		detailsRef.current.open = false;
		setIsOpen(false);
	};
	const style = {
		position: 'relative',
		zIndex: 1,
		backgroundColor: '#202225',
		border: '1px solid #4f545c',
		borderRadius: '3px',
		padding: '8px 12px',
		minWidth: '220px',
		color: '#dcddde',
		fontSize: '14px',
	};
	return (
		<details ref={detailsRef} style={{ ...style, opacity: select.disabled ? 0.55 : 1 }} onToggle={(event) => setIsOpen(event.currentTarget.open)}>
			<summary style={{ cursor: select.disabled ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
				<span>{displayedValue}</span><span>▼</span>
			</summary>
			<div style={{ position: 'absolute', zIndex: 20, top: 'calc(100% + 4px)', left: 0, right: 0, maxHeight: '240px', overflowY: 'auto', boxSizing: 'border-box', backgroundColor: '#18191c', border: '1px solid #111214', borderRadius: '4px', padding: '5px', boxShadow: '0 4px 12px #0008' }}>
				{options.length > 0 ? options.map((option, index) => (
					<button type="button" key={option.value || index} onClick={() => chooseOption(option)} disabled={select.disabled} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 4px', border: 0, borderRadius: '3px', background: selectedOptions.includes(option.value) ? '#35373c' : 'transparent', cursor: 'pointer', color: '#fff' }}>
						<div>{optionName(option)}</div>
						{option.description && <div style={{ color: '#b9bbbe', fontSize: '12px' }}>{option.description}</div>}
					</button>
				)) : <div style={{ color: '#b9bbbe', fontSize: '12px', padding: '5px 2px' }}>選択肢がありません</div>}
			</div>
		</details>
	);
}

function getSampleSelectOptions(type) {
	const sampleOptions = {
		5: ['ユーザー 1', 'ユーザー 2', 'ユーザー 3'],
		6: ['ロール 1', 'ロール 2', 'ロール 3'],
		7: ['ユーザー 1', 'ロール 1', 'ユーザー 2'],
		8: ['チャンネル 1', 'チャンネル 2', 'チャンネル 3'],
	};
	return (sampleOptions[type] || ['候補 1', '候補 2', '候補 3']).map((label, index) => ({ label, value: `${type}_${index}` }));
}

function ActionOverflowPreview({ menu }) {
	const detailsRef = useRef(null);
	const [isOpen, setIsOpen] = useState(false);
	useEffect(() => {
		if (!isOpen) return undefined;
		const closeOnOutsideClick = (event) => {
			if (!detailsRef.current?.contains(event.target)) {
				detailsRef.current.open = false;
				setIsOpen(false);
			}
		};
		document.addEventListener('pointerdown', closeOnOutsideClick);
		return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
	}, [isOpen]);
	return (
		<details ref={detailsRef} style={{ position: 'relative', zIndex: isOpen ? 10 : 1, minWidth: '44px' }} onToggle={(event) => setIsOpen(event.currentTarget.open)}>
			<summary aria-label="メニューを開く" style={{ listStyle: 'none', cursor: 'pointer', width: '44px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '3px', backgroundColor: '#4e5058', color: '#fff', fontSize: '20px' }}>⋯</summary>
			<div style={{ position: 'absolute', zIndex: 2, top: '36px', left: 0, minWidth: '190px', padding: '5px', backgroundColor: '#18191c', border: '1px solid #111214', borderRadius: '4px', boxShadow: '0 4px 12px #0008' }}>
				{(menu.groups || []).map((group, groupIndex) => (
					<div key={groupIndex} style={{ padding: '3px 0', borderBottom: groupIndex < menu.groups.length - 1 ? '1px solid #3f4147' : undefined }}>
						{group.label && <div style={{ padding: '5px 8px', color: '#949ba4', fontSize: '11px', fontWeight: 700 }}>{group.label}</div>}
						{(group.components || []).map((item, itemIndex) => (
							<div key={itemIndex} style={{ padding: '7px 8px', borderRadius: '3px', color: item.style === 2 ? '#f23f43' : '#dbdee1', opacity: item.disabled ? 0.5 : 1, fontSize: '14px' }}>
								{item.label || `項目 ${itemIndex + 1}`}{item.description && <div style={{ color: '#949ba4', fontSize: '12px' }}>{item.description}</div>}{item.style === 3 && <span style={{ color: '#949ba4', marginLeft: '6px' }}>↗</span>}
							</div>
						))}
					</div>
				))}
			</div>
		</details>
	);
}

function renderAccessory(accessory) {
	if (accessory.type === 'button') {
		return renderButton(accessory);
	} else if (accessory.type === 'thumbnail') {
		return (
			<img
				src={accessory.media?.url}
				alt="thumbnail"
				style={{
					width: '80px',
					height: '80px',
					objectFit: 'cover',
					borderRadius: '8px',
				}}
				onError={(e) => (e.target.style.display = 'none')}
			/>
		);
	}
	return null;
}

/**
 * Discord Embed Preview Component
 * Displays a preview of the Discord embed or v2 components
 */
export default function EmbedPreview({ embedData, v2Data, mode = 'v1' }) {
	const hasV2Containers = Boolean(
		v2Data && v2Data.containers && v2Data.containers.length > 0,
	);

	if (mode === 'v2') {
		if (hasV2Containers) {
			return renderV2Preview(v2Data);
		}

		return (
			<div
				className="pa3 bg-dark-gray"
				style={{ backgroundColor: '#36393f', minHeight: '300px' }}
			>
				<div className="flex items-start" style={{ maxWidth: '576px' }}>
					<img
						src="./assets/images/discord_logo.png"
						alt="Bot Avatar"
						style={{
							width: '40px',
							height: '40px',
							borderRadius: '50%',
							marginRight: '16px',
							backgroundColor: '#5865f2',
							padding: '8px',
							flexShrink: 0,
						}}
						onError={(e) => {
							e.target.src = './assets/images/discord_logo.svg';
							e.target.onerror = null;
						}}
					/>
					<div style={{ flex: 1, minWidth: 0 }}>
						<div className="flex items-center" style={{ marginBottom: '2px' }}>
							<span
								style={{
									color: '#ffffff',
									fontWeight: 500,
									fontSize: '16px',
									marginRight: '6px',
								}}
							>
								Discord Bot
							</span>
							<span
								style={{
									backgroundColor: '#5865f2',
									color: '#ffffff',
									fontSize: '10px',
									fontWeight: 500,
									padding: '2px 4px',
									borderRadius: '3px',
									textTransform: 'uppercase',
								}}
							>
								BOT
							</span>
							<span
								style={{
									color: '#a3a6aa',
									fontSize: '12px',
									marginLeft: '6px',
								}}
							>
								{moment().format('LT')}
							</span>
						</div>
						<div style={{ color: '#72767d', fontSize: '14px' }}>
							コンポーネントがありません
						</div>
					</div>
				</div>
			</div>
		);
	}

	const borderColor = embedData.color
		? `#${embedData.color.toString(16).padStart(6, '0')}`
		: '#202225';

	return (
		<div
			className="pa3 bg-dark-gray"
			style={{ backgroundColor: '#36393f', minHeight: '300px' }}
		>
			{/* Message Container */}
			<div className="flex items-start" style={{ maxWidth: '576px' }}>
				<img
					src="./assets/images/discord_logo.png"
					alt="Bot Avatar"
					style={{
						width: '40px',
						height: '40px',
						borderRadius: '50%',
						marginRight: '16px',
						backgroundColor: '#5865f2',
						padding: '8px',
						flexShrink: 0,
					}}
					onError={(e) => {
						// Fallback to SVG if PNG is not available
						e.target.src = './assets/images/discord_logo.svg';
						e.target.onerror = null;
					}}
				/>
				<div style={{ flex: 1, minWidth: 0 }}>
					{/* Username and timestamp */}
					<div className="flex items-center" style={{ marginBottom: '2px' }}>
						<span
							style={{
								color: '#ffffff',
								fontWeight: 500,
								fontSize: '16px',
								marginRight: '6px',
							}}
						>
							Discord Bot
						</span>
						<span
							style={{
								backgroundColor: '#5865f2',
								color: '#ffffff',
								fontSize: '10px',
								fontWeight: 500,
								padding: '2px 4px',
								borderRadius: '3px',
								textTransform: 'uppercase',
							}}
						>
							BOT
						</span>
						<span
							style={{
								color: '#a3a6aa',
								fontSize: '12px',
								marginLeft: '6px',
							}}
						>
							{moment().format('LT')}
						</span>
					</div>

					{/* Message Content */}
					{embedData.content && (
						<div
							style={{
								color: '#dcddde',
								fontSize: '16px',
								lineHeight: '1.375',
								marginBottom: '4px',
								wordWrap: 'break-word',
							}}
							dangerouslySetInnerHTML={{
								__html: parseMarkdown(embedData.content),
							}}
						/>
					)}

					{/* Embed */}
					<div
						className="embed-preview"
						style={{
							backgroundColor: '#2f3136',
							borderLeft: `4px solid ${borderColor}`,
							borderRadius: '4px',
							padding: '16px',
							color: '#dcddde',
							fontFamily:
								'Whitney, "Helvetica Neue", Helvetica, Arial, sans-serif',
							position: 'relative',
						}}
					>
						{/* Thumbnail */}
						{embedData.thumbnail?.url && (
							<img
								src={embedData.thumbnail.url}
								alt="thumbnail"
								style={{
									position: 'absolute',
									top: '16px',
									right: '16px',
									width: '80px',
									height: '80px',
									objectFit: 'cover',
									borderRadius: '8px',
								}}
								onError={(e) => (e.target.style.display = 'none')}
							/>
						)}

						{embedData.author?.name && (
							<div
								className="mb2 flex items-center"
								style={{ fontSize: '12px', fontWeight: 600 }}
							>
								{embedData.author.icon_url && (
									<img
										src={embedData.author.icon_url}
										alt="author"
										style={{
											width: '24px',
											height: '24px',
											borderRadius: '50%',
											marginRight: '8px',
										}}
										onError={(e) => (e.target.style.display = 'none')}
									/>
								)}
								{embedData.author.url ? (
									<a
										href={embedData.author.url}
										target="_blank"
										style={{ color: '#00b0f4', textDecoration: 'none' }}
									>
										{embedData.author.name}
									</a>
								) : (
									<span>{embedData.author.name}</span>
								)}
							</div>
						)}

						{embedData.title && (
							<div
								className="mb2"
								style={{ fontSize: '16px', fontWeight: 600 }}
							>
								{embedData.url ? (
									<a
										href={embedData.url}
										target="_blank"
										style={{ color: '#00b0f4', textDecoration: 'none' }}
									>
										{embedData.title}
									</a>
								) : (
									embedData.title
								)}
							</div>
						)}

						{embedData.description && (
							<div
								className="mb2"
								style={{ fontSize: '14px', lineHeight: '1.375' }}
								dangerouslySetInnerHTML={{
									__html: parseMarkdown(embedData.description),
								}}
							/>
						)}

						{embedData.fields && embedData.fields.length > 0 && (
							<div
								className="fields"
								style={{
									display: 'grid',
									gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
									gap: '8px',
									marginBottom: '8px',
								}}
							>
								{embedData.fields.map((field, index) => (
									<div
										key={index}
										style={{
											gridColumn: field.inline ? 'auto' : '1 / -1',
											fontSize: '14px',
										}}
									>
										<div style={{ fontWeight: 600, marginBottom: '4px' }}>
											{field.name}
										</div>
										<div
											style={{ lineHeight: '1.375' }}
											dangerouslySetInnerHTML={{
												__html: parseMarkdown(field.value),
											}}
										/>
									</div>
								))}
							</div>
						)}

						{/* Image */}
						{embedData.image?.url && (
							<img
								src={embedData.image.url}
								alt="embed image"
								style={{
									marginTop: '16px',
									maxWidth: '400px',
									width: '100%',
									borderRadius: '4px',
									display: 'block',
								}}
								onError={(e) => (e.target.style.display = 'none')}
							/>
						)}

						{(embedData.footer?.text || embedData.timestamp) && (
							<div
								className="flex items-center"
								style={{ fontSize: '12px', marginTop: '8px', color: '#b9bbbe' }}
							>
								{embedData.footer?.icon_url && (
									<img
										src={embedData.footer.icon_url}
										alt="footer"
										style={{
											width: '20px',
											height: '20px',
											borderRadius: '50%',
											marginRight: '8px',
										}}
										onError={(e) => (e.target.style.display = 'none')}
									/>
								)}
								<span>
									{embedData.footer?.text}
									{embedData.footer?.text && embedData.timestamp && ' • '}
									{embedData.timestamp &&
										moment(embedData.timestamp).format('lll')}
								</span>
							</div>
						)}
					</div>

					{/* Buttons */}
					{embedData.buttons && embedData.buttons.length > 0 && (
						<div style={{ marginTop: '8px' }}>
							{(() => {
								const rows = [];
								for (let i = 0; i < embedData.buttons.length; i += 5) {
									rows.push(embedData.buttons.slice(i, i + 5));
								}
								return rows.map((row, rowIndex) => (
									<div
										key={rowIndex}
										style={{
											display: 'flex',
											gap: '8px',
											marginBottom: rowIndex < rows.length - 1 ? '8px' : '0',
										}}
									>
										{row.map((button, buttonIndex) => {
											const index = rowIndex * 5 + buttonIndex;
											const getButtonStyle = (style, disabled) => {
												const baseStyle = {
													padding: '2px 16px',
													minHeight: '32px',
													borderRadius: '3px',
													fontWeight: 500,
													fontSize: '14px',
													border: 'none',
													cursor: disabled ? 'not-allowed' : 'pointer',
													opacity: disabled ? 0.5 : 1,
													textDecoration: 'none',
													display: 'inline-flex',
													alignItems: 'center',
													justifyContent: 'center',
												};

												switch (style) {
													case 1: // Primary
														return {
															...baseStyle,
															backgroundColor: '#5865f2',
															color: '#ffffff',
														};
													case 2: // Secondary
														return {
															...baseStyle,
															backgroundColor: '#4e5058',
															color: '#ffffff',
														};
													case 3: // Success
														return {
															...baseStyle,
															backgroundColor: '#248046',
															color: '#ffffff',
														};
													case 4: // Danger
														return {
															...baseStyle,
															backgroundColor: '#da373c',
															color: '#ffffff',
														};
													case 5: // Link
														return {
															...baseStyle,
															backgroundColor: '#4e5058',
															color: '#ffffff',
														};
													default:
														return baseStyle;
												}
											};

											const ExternalLinkIcon = () => (
												<svg
													width="16"
													height="16"
													viewBox="0 0 16 16"
													fill="none"
													stroke="currentColor"
													strokeWidth="2"
													strokeLinecap="round"
													strokeLinejoin="round"
													style={{ marginInlineStart: '8px' }}
												>
													<path d="M11 2H14V5M14 2L9 7" />
													<path d="M14 9V13C14 13.5 13.5 14 13 14H3C2.5 14 2 13.5 2 13V3C2 2.5 2.5 2 3 2H7" />
												</svg>
											);

											const buttonStyle = getButtonStyle(
												button.style,
												button.disabled,
											);

											return button.style === 5 && button.url ? (
												<a
													key={index}
													href={button.url}
													target="_blank"
													rel="noopener noreferrer"
													style={buttonStyle}
												>
													{button.label || 'Link'}
													<ExternalLinkIcon />
												</a>
											) : (
												<button
													key={index}
													style={buttonStyle}
													disabled={button.disabled}
												>
													{button.label || 'Button'}
												</button>
											);
										})}
									</div>
								));
							})()}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
